import {
  OcrSettings,
  SummaryType,
  StructuredDataResponse,
  SentimentAnalysis,
  CodeSnippet,
  KeyInsight,
  EmailContent,
  EmailReplyAnalysis,
  KnowledgeGraphData,
  Language,
  PodcastLanguage,
  OcrRecognitionLanguage,
  PodcastStyleId,
  ImageDescriptionDepth,
  PodcastFidelityId,
} from '../types';
import { isPptxFile, parsePptxArrayBuffer } from '../utils/pptxParser';

declare var mammoth: any;

let allowNsfwMode = false;

export const setSafetyMode = (allowNsfw: boolean) => {
  allowNsfwMode = allowNsfw;
};

export interface ChatSession {
  sendMessage: (params: { message: string }) => Promise<{ text: string }>;
  sendMessageStream: (params: { message: string }, onChunk: (chunkText: string, fullText: string) => void) => Promise<string>;
}

const postJson = async <T>(url: string, body: Record<string, unknown>): Promise<T> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, allowNsfw: allowNsfwMode }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((payload as { error?: string }).error || `Request failed (${response.status})`);
  }
  return payload as T;
};

const postJob = async <T>(startUrl: string, body: Record<string, unknown>): Promise<T> => {
  const { jobId } = await postJson<{ jobId: string }>(startUrl, body);
  const deadline = Date.now() + 60 * 60 * 1000;
  let consecutivePollFailures = 0;

  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    let pollRes: Response;
    try {
      pollRes = await fetch(`/api/gemini/jobs/${encodeURIComponent(jobId)}`);
    } catch (err) {
      consecutivePollFailures++;
      if (consecutivePollFailures >= 6) {
        throw err instanceof Error ? err : new Error('Network error while checking generation status.');
      }
      continue;
    }

    const payload = await pollRes.json().catch(() => ({})) as {
      status?: 'pending' | 'done' | 'error';
      result?: T;
      error?: string;
    };

    if (!pollRes.ok) {
      if (pollRes.status >= 500 && consecutivePollFailures < 5) {
        consecutivePollFailures++;
        continue;
      }
      throw new Error(payload.error || `Request failed (${pollRes.status})`);
    }

    consecutivePollFailures = 0;

    if (payload.status === 'done') {
      return payload.result as T;
    }
    if (payload.status === 'error') {
      throw new Error(payload.error || 'Generation failed.');
    }
  }

  throw new Error('Generation timed out after 60 minutes. Please try again with a shorter input.');
};

const postSseStream = async (
  url: string,
  body: Record<string, unknown>,
  onChunk?: (chunkText: string, fullText: string) => void
): Promise<string> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, allowNsfw: allowNsfwMode }),
  });

  if (!response.ok) {
    const errPayload = await response.json().catch(() => ({}));
    throw new Error((errPayload as { error?: string }).error || `Request failed (${response.status})`);
  }

  if (!response.body) {
    throw new Error('Streaming response body is unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const event of events) {
      const dataLine = event
        .split('\n')
        .find((line) => line.startsWith('data:'));
      if (!dataLine) continue;
      const jsonStr = dataLine.slice(5).trim();
      if (!jsonStr) continue;

      const parsed = JSON.parse(jsonStr) as { text?: string; done?: boolean; error?: string };
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      if (parsed.text) {
        fullText += parsed.text;
        onChunk?.(parsed.text, fullText);
      }
    }
  }

  return fullText;
};

export const fileToBase64 = (file: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const base64ToUint8Array = async (base64: string): Promise<Uint8Array> => {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

const base64ToAudioObjectUrl = async (base64: string, mimeType: string = 'audio/wav'): Promise<string> => {
  const bytes = await base64ToUint8Array(base64);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: mimeType });
  return URL.createObjectURL(blob);
};

export const extractTextFromDocument = async (
  base64Data: string,
  mimeType: string,
  settings: OcrSettings = {
    language: 'Auto' as OcrRecognitionLanguage,
    outputFormat: 'markdown',
    ignoreHeadersFooters: true,
    style: 'Auto',
    tone: 'Auto',
    length: 'Auto',
    complexity: 'Auto',
    focus: 'Auto',
    purpose: 'Auto',
  },
  extractEmailFields: boolean = false,
  uiLanguage: Language = 'English',
  smartDescriptionFlag: boolean = false,
  imageDescriptionDepth: ImageDescriptionDepth = 'normal'
): Promise<string> => {
  const isDocx = mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isPptx = isPptxFile(mimeType);
  let docxHtml: string | undefined;
  let pptxContent: string | undefined;

  if (isDocx) {
    if (typeof mammoth === 'undefined') {
      throw new Error('Mammoth library not loaded. Cannot process DOCX.');
    }
    const res = await fetch(`data:${mimeType};base64,${base64Data}`);
    const arrayBuffer = await res.arrayBuffer();
    const converted = await mammoth.convertToHtml({ arrayBuffer });
    docxHtml = converted.value;
  } else if (isPptx) {
    const bytes = await base64ToUint8Array(base64Data);
    const parsed = await parsePptxArrayBuffer(bytes, {
      ignoreHeadersFooters: settings.ignoreHeadersFooters ?? true,
    });
    pptxContent =
      settings.outputFormat === 'text' ? parsed.formattedPlainText : parsed.formattedMarkdown;
    if (!pptxContent.trim()) {
      throw new Error('No readable text found in this PowerPoint presentation.');
    }
  }

  const data = await postJob<{ text: string }>('/api/gemini/extract/start', {
    base64Data: isDocx || isPptx ? undefined : base64Data,
    docxHtml,
    pptxContent,
    mimeType,
    settings,
    extractEmailFields,
    uiLanguage,
    smartDescriptionFlag,
    imageDescriptionDepth,
  });
  return data.text;
};

export const generatePodcastScript = async (
  text: string,
  targetLanguage: PodcastLanguage,
  host1Name: string,
  host2Name: string,
  dialogueStyle: PodcastStyleId = 'standard',
  fidelity: PodcastFidelityId = 'balanced',
  systemInstruction?: string
): Promise<string> => {
  const data = await postJob<{ script: string }>('/api/gemini/podcast-script/start', {
    text,
    targetLanguage,
    host1Name,
    host2Name,
    dialogueStyle,
    fidelity,
    systemInstruction,
  });
  return data.script;
};

export const generatePodcastAudio = async (
  script: string,
  host1Voice: string,
  host2Voice: string,
  host1Name: string,
  host2Name: string,
  dialogueStyle: PodcastStyleId = 'standard',
  podcastLanguage: PodcastLanguage = 'English',
  fidelity: PodcastFidelityId = 'balanced'
): Promise<string> => {
  const data = await postJob<{ audioBase64: string; mimeType: string }>('/api/gemini/podcast-audio/start', {
    script,
    host1Voice,
    host2Voice,
    host1Name,
    host2Name,
    dialogueStyle,
    podcastLanguage,
    fidelity,
  });
  return base64ToAudioObjectUrl(data.audioBase64, data.mimeType || 'audio/wav');
};

export const generateImage = async (prompt: string, aspectRatio: string = '1:1'): Promise<string> => {
  const data = await postJson<{ imageUrl: string }>('/api/gemini/image/generate', {
    prompt,
    aspectRatio,
  });
  return data.imageUrl;
};

export const editImage = async (base64Data: string, mimeType: string, prompt: string): Promise<string> => {
  const data = await postJson<{ imageUrl: string }>('/api/gemini/image/edit', {
    base64Data,
    mimeType,
    prompt,
  });
  return data.imageUrl;
};

export const extractEmailContent = async (base64Data: string, mimeType: string): Promise<EmailContent> => {
  return postJson<EmailContent>('/api/gemini/email/extract', {
    base64Data,
    mimeType,
  });
};

export const extractTextFromYouTube = async (
  url: string,
  language: Language
): Promise<{ text: string; sourceUrls: string[] }> => {
  return postJson<{ text: string; sourceUrls: string[] }>('/api/gemini/youtube', {
    url,
    language,
  });
};

export const translateText = async (text: string, targetLanguage: Language): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/translate', {
    text,
    targetLanguage,
  });
  return data.text;
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/transcribe', {
    base64Audio,
    mimeType,
  });
  return data.text;
};

export const cleanTextForSpeech = async (text: string): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/clean-speech', {
    text,
  });
  return data.text;
};

export const generateSpeech = async (
  text: string,
  voiceName: string = 'Puck',
  language?: string
): Promise<string> => {
  const data = await postJob<{ audioBase64: string; mimeType: string }>('/api/gemini/tts/start', {
    text,
    voiceName,
    language,
  });
  return base64ToAudioObjectUrl(data.audioBase64, data.mimeType || 'audio/wav');
};

export const summarizeText = async (text: string, type: SummaryType, language: Language): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/summarize', {
    text,
    type,
    language,
  });
  return data.text;
};

export const extractEntities = async (text: string): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/entities', { text });
  return data.text;
};

export const generateQuiz = async (text: string, language: Language): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/quiz', { text, language });
  return data.text;
};

export const simplifyText = async (text: string, language: Language): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/simplify', { text, language });
  return data.text;
};

export const generateMindMap = async (text: string): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/mindmap', { text });
  return data.text;
};

export const extractStructuredData = async (text: string): Promise<StructuredDataResponse[]> => {
  const res = await postJson<{ data: StructuredDataResponse[] }>('/api/gemini/structured-data', { text });
  return res.data || [];
};

export const analyzeSentimentAndTone = async (text: string): Promise<SentimentAnalysis> => {
  return postJson<SentimentAnalysis>('/api/gemini/sentiment', { text });
};

export const extractCodeSnippets = async (text: string): Promise<CodeSnippet[]> => {
  const res = await postJson<{ snippets: CodeSnippet[] }>('/api/gemini/code-snippets', { text });
  return res.snippets || [];
};

export const generateContentFromPrompt = async (
  text: string,
  prompt: string,
  language: Language
): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/generate-content', {
    text,
    prompt,
    language,
  });
  return data.text;
};

export const extractKeyInsights = async (text: string, language: Language): Promise<KeyInsight[]> => {
  const res = await postJson<{ insights: KeyInsight[] }>('/api/gemini/key-insights', {
    text,
    language,
  });
  return res.insights || [];
};

export const compareDocuments = async (
  text1: string,
  text2: string,
  language: Language
): Promise<string> => {
  const data = await postJson<{ text: string }>('/api/gemini/compare', {
    text1,
    text2,
    language,
  });
  return data.text;
};

export const analyzeAndImproveEmailReply = async (
  draft: string,
  originalEmail: EmailContent,
  language: Language,
  systemInstruction?: string
): Promise<EmailReplyAnalysis> => {
  return postJson<EmailReplyAnalysis>('/api/gemini/email/analyze-reply', {
    draft,
    originalEmail,
    language,
    systemInstruction,
  });
};

export const createChatSession = (text: string, systemInstruction?: string): ChatSession => {
  const history: Array<{ role: 'user' | 'model'; text: string }> = [];

  const sendMessageStream = async (
    { message }: { message: string },
    onChunk: (chunkText: string, fullText: string) => void
  ): Promise<string> => {
    const reply = await postSseStream(
      '/api/gemini/chat/stream',
      {
        contextText: text,
        history,
        message,
        systemInstruction,
      },
      onChunk
    );
    history.push({ role: 'user', text: message });
    history.push({ role: 'model', text: reply });
    return reply;
  };

  const sendMessage = async ({ message }: { message: string }): Promise<{ text: string }> => {
    const reply = await sendMessageStream({ message }, () => {});
    return { text: reply };
  };

  return { sendMessage, sendMessageStream };
};

export const generateThinkingContent = async (
  prompt: string,
  budget: number,
  onChunk?: (chunkText: string, fullText: string) => void
): Promise<string> => {
  return postSseStream(
    '/api/gemini/thinking/stream',
    { prompt, budget },
    onChunk
  );
};

export const generateKnowledgeGraph = async (text: string): Promise<KnowledgeGraphData> => {
  return postJson<KnowledgeGraphData>('/api/gemini/knowledge-graph', { text });
};

export const countWords = (text: string): number => {
  return text.trim().split(/\s+/).filter((w) => w.length > 0).length;
};