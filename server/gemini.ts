import {
  GoogleGenAI,
  Modality,
  ThinkingLevel,
  HarmCategory,
  HarmBlockThreshold,
} from '@google/genai';
import type { Content, LiveServerMessage } from '@google/genai';
import type { OcrSettings, EmailContent, Language, PodcastLanguage, PodcastStyleId, ImageDescriptionDepth, PodcastFidelityId } from '../types.ts';
import { getPodcastStyleById } from '../utils/podcastStyles.ts';
import { getPodcastFidelityById } from '../utils/podcastFidelity.ts';
import { isPptxFile, parsePptxArrayBuffer } from '../utils/pptxParser.ts';

const getApiKey = () => (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();

const clientCache = new Map<string, { apiKey: string; client: GoogleGenAI }>();

const getClient = (apiVersion?: string): GoogleGenAI => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Server API key is not configured. Please set GEMINI_API_KEY in Settings > Secrets.');
  }
  const cacheKey = apiVersion || 'default';
  const cached = clientCache.get(cacheKey);
  if (cached && cached.apiKey === apiKey) {
    return cached.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      timeout: 15 * 60 * 1000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  clientCache.set(cacheKey, { apiKey, client });
  return client;
};

export const getAi = () => getClient();
export const getTtsAi = () => getClient('v1beta');
export const getLiveAi = () => getClient('v1beta');
export const getImageAi = () => getClient('v1beta');

const SAFE_SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
];

const PERMISSIVE_SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.OFF },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.OFF },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.OFF },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.OFF },
];

const getSafetySettings = (allowNsfw?: boolean) =>
  allowNsfw ? PERMISSIVE_SAFETY_SETTINGS : SAFE_SAFETY_SETTINGS;

export const ensureApiKey = () => {
  if (!getApiKey()) {
    throw new Error('Server API key is not configured. Please set GEMINI_API_KEY in Settings > Secrets.');
  }
};

export const formatGeminiError = (error: unknown): { status: number; message: string } => {
  const err = error as { status?: number; message?: string };
  const rawMessage = err?.message || 'An unexpected AI service error occurred.';

  if (rawMessage.includes('GEMINI_API_KEY') || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('API key not valid')) {
    return { status: 400, message: 'Invalid or missing API key. Please check Settings > Secrets.' };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || err?.status === 403) {
    return { status: 403, message: 'Permission denied by Gemini API. Please check your API key in Settings > Secrets.' };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || err?.status === 429) {
    return { status: 429, message: 'Rate limit or quota exceeded (429). Please wait a moment and try again, or check your API key quota in Settings > Secrets.' };
  }
  if (rawMessage.includes('Safety Filters') || rawMessage.includes('SAFETY')) {
    return { status: 422, message: rawMessage };
  }
  if (rawMessage.includes('400') || err?.status === 400) {
    return { status: 400, message: rawMessage };
  }
  return { status: err?.status && err.status >= 400 && err.status < 600 ? err.status : 500, message: rawMessage };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getErrStatus = (error: unknown): number | undefined => {
  const e = error as { status?: number; message?: string };
  if (typeof e?.status === 'number') return e.status;
  const msg = e?.message || '';
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('"code":429') || msg.includes(' 429')) return 429;
  if (msg.includes('NOT_FOUND') || msg.includes('"code":404')) return 404;
  if (msg.includes('UNAVAILABLE') || msg.includes('"code":503')) return 503;
  return undefined;
};

const isDailyQuotaError = (error: unknown): boolean => {
  const msg = (error as { message?: string })?.message || '';
  return (
    msg.includes('GenerateRequestsPerDay') ||
    msg.includes('requests per day limit exceeded') ||
    msg.includes('PerDay')
  );
};

let flashTtsDailyQuotaUntil = 0;

const generateContentWithRetry = async (
  client: GoogleGenAI,
  request: Parameters<GoogleGenAI['models']['generateContent']>[0]
) => {
  const primaryModel = request.model;
  const maxRetries = 2;

  if (primaryModel === 'gemini-3.8-flash-tts' && Date.now() < flashTtsDailyQuotaUntil) {
    return client.models.generateContent({
      ...request,
      model: 'gemini-3.8-flash-lite-tts',
    });
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await client.models.generateContent(request);
    } catch (error) {
      const status = getErrStatus(error);
      const dailyQuotaHit = status === 429 && isDailyQuotaError(error);

      if (dailyQuotaHit && primaryModel === 'gemini-3.8-flash-tts') {
        flashTtsDailyQuotaUntil = Date.now() + 15 * 60 * 1000;
      }

      const isRetryable = !dailyQuotaHit && (status === 429 || status === 503 || status === 500);
      if (isRetryable && attempt < maxRetries) {
        await sleep(900 * (attempt + 1));
        continue;
      }

      if ((status === 429 || status === 404 || status === 503) && primaryModel === 'gemini-4-hydrogen') {
        const fallbackConfig = { ...(request.config || {}) } as Record<string, unknown>;
        delete fallbackConfig.thinkingConfig;
        try {
          return await client.models.generateContent({
            ...request,
            model: 'gemini-3.5-flash-lite',
            config: fallbackConfig as any,
          });
        } catch (fallbackErr) {
          console.warn('[Gemini Fallback Error]', (fallbackErr as Error)?.message || fallbackErr);
          throw error;
        }
      }

      if ((status === 429 || status === 404 || status === 503 || status === 500) && primaryModel === 'gemini-3.8-flash-tts') {
        for (let fbAttempt = 0; fbAttempt < 2; fbAttempt++) {
          try {
            if (fbAttempt > 0) await sleep(1500);
            return await client.models.generateContent({
              ...request,
              model: 'gemini-3.8-flash-lite-tts',
            });
          } catch (fallbackErr) {
            const fbStatus = getErrStatus(fallbackErr);
            if ((fbStatus === 429 || fbStatus === 503) && fbAttempt === 0) {
              continue;
            }
            console.warn('[Gemini TTS Fallback Error]', (fallbackErr as Error)?.message || fallbackErr);
            throw fallbackErr;
          }
        }
      }

      throw error;
    }
  }

  throw new Error('Failed to generate content.');
};

export const extractTextFromDocumentServer = async (params: {
  base64Data?: string;
  docxHtml?: string;
  pptxContent?: string;
  mimeType: string;
  settings?: Partial<OcrSettings>;
  extractEmailFields?: boolean;
  uiLanguage?: Language;
  smartDescriptionFlag?: boolean;
  imageDescriptionDepth?: ImageDescriptionDepth;
  allowNsfw?: boolean;
}): Promise<string> => {
  const {
    base64Data,
    docxHtml,
    pptxContent,
    mimeType,
    settings = {},
    extractEmailFields = false,
    uiLanguage = 'English',
    smartDescriptionFlag = false,
    imageDescriptionDepth = 'normal',
    allowNsfw = false,
  } = params;

  const normalizedMimeType =
    mimeType === 'image/jpg' ? 'image/jpeg' : mimeType || 'application/octet-stream';

  const isDocx = normalizedMimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isPptx = isPptxFile(normalizedMimeType);
  const isImage = normalizedMimeType.startsWith('image/');
  const isText = normalizedMimeType === 'text/plain';

  const effectiveLanguage = !settings.language || settings.language === 'Auto' ? uiLanguage : settings.language;
  const outputFormat = settings.outputFormat || 'markdown';
  const ignoreHeadersFooters = settings.ignoreHeadersFooters ?? true;
  const isTrainingMode = Boolean(settings.trainingMode);

  const langInstruction = `Output language: ${effectiveLanguage}.`;
  const formatInstruction =
    outputFormat === 'markdown'
      ? 'Use Markdown formatting (headings, lists, tables).'
      : 'Output plain text only.';
  const cleanInstruction = ignoreHeadersFooters
    ? 'Ignore headers, footers, and page numbers.'
    : 'Include all visible text.';
  const advancedDocInstruction =
    'Extract all text verbatim. Preserve structure. If there are tables, represent them as Markdown tables.';

  const smartParts = [
    settings.style && settings.style !== 'Auto' ? `Style: ${settings.style}` : '',
    settings.tone && settings.tone !== 'Auto' ? `Tone: ${settings.tone}` : '',
    settings.length && settings.length !== 'Auto' ? `Length: ${settings.length}` : '',
    settings.complexity && settings.complexity !== 'Auto' ? `Complexity: ${settings.complexity}` : '',
    settings.focus && settings.focus !== 'Auto' ? `Focus: ${settings.focus}` : '',
    settings.purpose && settings.purpose !== 'Auto' ? `Purpose: ${settings.purpose}` : '',
  ].filter(Boolean);
  const smartConfig = smartParts.length > 0 ? `Smart transcription parameters: ${smartParts.join('; ')}.` : '';

  const trainingDirective = isTrainingMode
    ? `TRAINING & MEMORIZATION MODE (ACTIVE):
Transform and organize ALL content from this source strictly as a structured study & training guide in ${effectiveLanguage} (preserve specialized technical/industry acronyms, codes, or English terms verbatim where they appear in the source).
Rules:
1. 100% factual fidelity: Keep EVERY rule, number, limit, threshold, exception, table, and procedure from the source—do NOT invent or extrapolate facts.
2. Structure clearly for learning & memorization:
   - Use clear numbered topic sections matching the source.
   - Include "Key Terms & Definitions" (exact, concise definitions).
   - Include "Rules, Limits & Step-by-Step Procedures" (numbered checklists, bolded critical figures/limits/warnings).
   - End with "Memorization Drills & Self-Check Q&A" (concise question-and-answer pairs covering the core rules and numbers strictly from this material so the user can drill and memorize them).`
    : '';

  let resolvedPptxContent = (pptxContent || '').trim();
  if (isPptx && !resolvedPptxContent && base64Data) {
    const parsed = await parsePptxArrayBuffer(Buffer.from(base64Data, 'base64'), {
      ignoreHeadersFooters,
    });
    resolvedPptxContent = (outputFormat === 'text' ? parsed.formattedPlainText : parsed.formattedMarkdown).trim();
  }

  if (isPptx) {
    if (!resolvedPptxContent) {
      throw new Error('No readable text found in this PowerPoint presentation.');
    }
    const hasExplicitTargetLanguage = Boolean(settings.language && settings.language !== 'Auto');
    // Preserve exact bilingual/original slide layout deterministically unless smart transformation, training mode, or forced target language is requested
    if (!isTrainingMode && smartParts.length === 0 && !hasExplicitTargetLanguage) {
      return resolvedPptxContent;
    }
  }

  ensureApiKey();

  let userPrompt = `Extract content from this file. ${langInstruction} ${formatInstruction} ${cleanInstruction} ${advancedDocInstruction} ${smartConfig} ${trainingDirective}`.trim();

  if (isImage && trainingDirective && !extractEmailFields) {
    userPrompt = `Extract all visible text, diagrams, labels, tables, and visual details from this image accurately, then structure the output for training and memorization.\n\n${langInstruction} ${formatInstruction} ${smartConfig}\n\n${trainingDirective}`.trim();
  } else if (isImage && smartDescriptionFlag) {
    const styleSuffix = smartConfig ? ` Apply these additional preferences where appropriate: ${smartConfig}` : '';
    if (imageDescriptionDepth === 'short') {
      userPrompt = `Describe this image thoroughly in ${effectiveLanguage}, targeting 480 to 600 words (enough for 2.5 to 3 full minutes of spoken audio). Write in smooth, engaging, uninterrupted prose across 4 to 5 well-developed paragraphs covering: (1) overall composition and primary subject, (2) clothing, posture, expressions, and immediate objects, (3) background setting and environment, and (4) lighting, colors, mood, and final visual impression. Do not rush or make it too brief—aim for ~520 words.${styleSuffix}`;
    } else if (imageDescriptionDepth === 'detailed') {
      userPrompt = `Write an exhaustive, deeply observational, uninterrupted description of this image in ${effectiveLanguage}, targeting 1,800 to 2,200 words (enough for a full 10 minutes of spoken audio). Write in rich, flowing, uninterrupted prose (no dry bullet lists, no headings) and explore every layer slowly and vividly: overall framing and spatial layout, foreground elements in fine detail, midground subjects—expressions, gaze, posture, hands, clothing folds and fabrics, background architecture or landscape, light sources, highlights, and shadow gradients, full color palette and tonal contrasts, surface textures and materials, tiny or easy-to-miss background details, any visible text or symbols, implied story or symbolism, and emotional atmosphere. Do NOT wrap up early—write a deep, expansive 10–12 paragraph narrative of roughly 1,900 words.${styleSuffix}`;
    } else {
      userPrompt = `Describe this image in rich, balanced detail in ${effectiveLanguage}, targeting 900 to 1,100 words (enough for a full 5 minutes of spoken audio). Write in smooth, flowing, uninterrupted prose across 6 to 8 cohesive paragraphs covering: (1) overall scene and composition, (2) main subjects, expressions, and poses, (3) foreground objects and textures, (4) setting and background details, (5) lighting, shadows, and color palette, and (6) visible text, context, and atmosphere. Do not summarize early—aim for ~950 words.${styleSuffix}`;
    }
  } else if (isImage && extractEmailFields) {
    userPrompt = `Extract email fields (sender, recipient, subject, body) from this image in ${effectiveLanguage}. Return as structured text.`;
  } else if (isImage) {
    userPrompt = `OCR this image. Extract all visible text. ${langInstruction} ${formatInstruction} ${smartConfig}`.trim();
  }

  let contents: Content;
  if (isPptx) {
    const pptxLanguageRule =
      settings.language && settings.language !== 'Auto'
        ? `Output language: ${settings.language}.`
        : 'Preserve the original language(s) of each slide verbatim (do NOT translate mixed Russian/English or other languages).';
    contents = {
      role: 'user',
      parts: [
        {
          text: `${
            isTrainingMode
              ? `Convert this PowerPoint presentation into a structured Training & Memorization Guide. Keep all slide facts, tables, terms, numbers, and speaker notes accurate. ${pptxLanguageRule} ${formatInstruction} ${smartConfig} ${trainingDirective}`
              : `Refine and format this extracted PowerPoint slide-by-slide content cleanly. Keep slide numbering, headings, bullet hierarchy, Markdown tables, and speaker notes well-structured. ${pptxLanguageRule} ${formatInstruction} ${smartConfig}`
          }`.trim(),
        },
        { text: resolvedPptxContent },
      ],
    };
  } else if (isDocx) {
    if (!docxHtml) {
      throw new Error('DOCX HTML content is missing.');
    }
    contents = {
      role: 'user',
      parts: [
        { text: `Analyze this HTML content and extract the main text. ${langInstruction} ${formatInstruction} ${cleanInstruction} ${smartConfig} ${trainingDirective}`.trim() },
        { text: docxHtml },
      ],
    };
  } else if (isText) {
    if (!base64Data) {
      throw new Error('Text file data is missing.');
    }
    const decodedText = Buffer.from(base64Data, 'base64').toString('utf-8');
    contents = {
      role: 'user',
      parts: [{ text: `${userPrompt}\n\nDocument text:\n${decodedText}` }],
    };
  } else {
    if (!base64Data) {
      throw new Error('File data is missing.');
    }
    contents = {
      role: 'user',
      parts: [
        { inlineData: { mimeType: normalizedMimeType, data: base64Data } },
        { text: userPrompt },
      ],
    };
  }

  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      safetySettings: getSafetySettings(allowNsfw),
      ...((isImage && smartDescriptionFlag) || isPptx || isTrainingMode
        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
        : {}),
    },
  });

  const candidate = response.candidates?.[0];
  if (candidate?.finishReason === 'SAFETY' || String(candidate?.finishReason) === 'IMAGE_SAFETY') {
    throw new Error('Content blocked by Safety Filters. Turn off Safety Mode (Shield icon) to proceed.');
  }

  let text = response.text;
  if (!text) {
    if (isImage && !smartDescriptionFlag) {
      return 'No readable text found in this image.';
    }
    if (candidate?.finishReason) {
      return `[Extraction ended with reason: ${candidate.finishReason}. The document might be empty or content was filtered.]`;
    }
    throw new Error('No text was extracted. The document might be empty, password protected, or corrupted.');
  }

  if (isImage && smartDescriptionFlag && base64Data) {
    const countWordsLocal = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
    const depthTargets: Record<ImageDescriptionDepth, { minWords: number; maxContinuations: number; targetTotal: number }> = {
      short: { minWords: 420, maxContinuations: 1, targetTotal: 520 },
      normal: { minWords: 820, maxContinuations: 2, targetTotal: 980 },
      detailed: { minWords: 1650, maxContinuations: 3, targetTotal: 1950 },
    };
    const cfg = depthTargets[imageDescriptionDepth] || depthTargets.normal;

    for (let pass = 0; pass < cfg.maxContinuations; pass++) {
      const currentWords = countWordsLocal(text);
      if (currentWords >= cfg.minWords) break;
      const remainingWords = Math.max(220, cfg.targetTotal - currentWords);
      const lastSnippet = text.slice(-700);

      const continuationPrompt = `You already wrote the beginning of the image description (${currentWords} words). Continue seamlessly in ${effectiveLanguage} directly from the end of your previous paragraph without repeating anything already covered, without greetings or meta-commentary, and add roughly ${remainingWords} more words of rich, observational prose exploring remaining visual layers (textures, lighting nuances, shadow transitions, subtle background details, expressions/posture, atmosphere, and visual storytelling).

Previous ending:
"...${lastSnippet}"

Continue cleanly with new paragraphs:`;

      try {
        const contRes = await generateContentWithRetry(getAi(), {
          model: 'gemini-4-hydrogen',
          contents: {
            role: 'user',
            parts: [
              { inlineData: { mimeType: normalizedMimeType, data: base64Data } },
              { text: continuationPrompt },
            ],
          },
          config: {
            safetySettings: getSafetySettings(allowNsfw),
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        const extra = (contRes.text || '').trim();
        if (!extra || countWordsLocal(extra) < 40) break;
        text = `${text.trim()}\n\n${extra}`;
      } catch {
        break;
      }
    }
  }

  return text;
};

const splitSourceIntoChunks = (text: string, maxChunkChars: number = 3800): string[] => {
  if (text.length <= 4200) {
    return [text];
  }

  const paragraphs = text.split(/\n{2,}/);
  const chunks: string[] = [];
  let current = '';

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    if (current && current.length + trimmed.length + 2 > maxChunkChars) {
      chunks.push(current.trim());
      current = trimmed;
    } else if (!current && trimmed.length > maxChunkChars) {
      // Split long paragraph by sentence boundaries
      const sentences = trimmed.split(/(?<=[.!?])\s+/);
      let sentenceBuf = '';
      for (const s of sentences) {
        if (sentenceBuf && sentenceBuf.length + s.length + 1 > maxChunkChars) {
          chunks.push(sentenceBuf.trim());
          sentenceBuf = s;
        } else {
          sentenceBuf = sentenceBuf ? `${sentenceBuf} ${s}` : s;
        }
      }
      if (sentenceBuf.trim()) {
        current = sentenceBuf.trim();
      }
    } else {
      current = current ? `${current}\n\n${trimmed}` : trimmed;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks.length > 0 ? chunks : [text];
};

export const generatePodcastScriptServer = async (params: {
  text: string;
  targetLanguage: PodcastLanguage;
  host1Name: string;
  host2Name: string;
  dialogueStyle?: PodcastStyleId;
  fidelity?: PodcastFidelityId;
  systemInstruction?: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const {
    text,
    targetLanguage,
    host1Name,
    host2Name,
    dialogueStyle = 'standard',
    fidelity = 'balanced',
    systemInstruction,
    allowNsfw,
  } = params;
  const safeText = text.length > 800000 ? text.substring(0, 800000) + '...[truncated]' : text;
  const stylePreset = getPodcastStyleById(dialogueStyle);
  const fidelityPreset = getPodcastFidelityById(fidelity);
  const chunks = splitSourceIntoChunks(safeText, 4800);
  const countWordsLocal = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  const sourceWords = countWordsLocal(safeText);
  const targetTotalWords =
    sourceWords >= 1350
      ? Math.max(1850, Math.round(sourceWords * 1.1))
      : sourceWords >= 650
      ? Math.max(920, Math.round(sourceWords * 1.15))
      : sourceWords >= 320
      ? Math.max(480, Math.round(sourceWords * 1.25))
      : Math.max(380, Math.round(sourceWords * 1.4));
  const minTotalWords = Math.round(targetTotalWords * 0.85);
  const perChunkTargetWords = Math.max(260, Math.round(targetTotalWords / chunks.length));

  const isBilingual = targetLanguage === 'Bilingual';
  const isTrainingMode = fidelity === 'training' || dialogueStyle === 'training';
  const languageLabelForPrompt = isBilingual
    ? 'mixed Russian and English (RU + EN bilingual)'
    : targetLanguage;

  let openingRule = '';
  if (isTrainingMode) {
    if (targetLanguage === 'Russian') {
      openingRule = `MANDATORY TRAINING SESSION OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name} — Instructor): Begin directly with a clear, focused training opening (e.g., "Привет, ${host2Name}! Начинаем обучающий разбор материала. Сегодня без лишней воды разберём ключевые правила, проговорим важные детали по несколько раз и закрепим всё на практике.").
- Line 2 (${host2Name} — Trainee): Respond ready to learn ("Привет, ${host1Name}! Отлично, я готов запоминать. Давай по порядку, шаг за шагом.").
- CRITICAL AFTER LINE 2: Keep everything focused and natural without repeatedly calling each other by name.`;
    } else if (isBilingual) {
      openingRule = `MANDATORY TRAINING SESSION OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name} — Instructor): Begin with a focused bilingual training opening ("Привет, ${host2Name}! Начинаем обучающий разбор материала — ключевые термины проговариваем и на русском, и в оригинале на английском, чтобы всё чётко запомнилось.").
- Line 2 (${host2Name} — Trainee): Respond ready ("Привет, ${host1Name}! Готов, давай разбирать шаг за шагом и сразу закреплять.").
- CRITICAL AFTER LINE 2: Keep everything focused and natural without repeatedly calling each other by name.`;
    } else if (targetLanguage === 'Slovak') {
      openingRule = `MANDATORY TRAINING SESSION OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name} — Instructor): Begin directly ("Ahoj, ${host2Name}! Začíname dnešný tréningový blok. Prejdeme si materiál krok za krokom, zopakujeme kľúčové pojmy a všetko si upevníme.").
- Line 2 (${host2Name} — Trainee): Respond ready ("Ahoj, ${host1Name}! Som pripravený, poďme na to postupne.").`;
    } else {
      openingRule = `MANDATORY TRAINING SESSION OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name} — Instructor): Begin directly ("Hi ${host2Name}! Let's start today's focused training session. No fluff—we'll break down every rule step by step, repeat the key figures and terms, and lock them into memory.").
- Line 2 (${host2Name} — Trainee): Respond ready ("Hi ${host1Name}! Ready to learn—let's go through it point by point.").`;
    }
  } else if (targetLanguage === 'Russian') {
    openingRule = `MANDATORY PERSONALIZED GREETING & OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name}): MUST begin word-for-word with "Всем привет, мы на подкасте, сегодня поболтаем!", greet ${host2Name} directly by name (e.g., "Привет, ${host2Name}!"), and transition smoothly in first person ("Мы сегодня здесь, и мы обсуждаем вот это фото..." or "вот эту картинку..." / this topic) in the "${stylePreset.title}" vibe.
- Line 2 (${host2Name}): MUST greet ${host1Name} back by name (e.g., "Привет, ${host1Name}!" / "Салют, ${host1Name}!") and react immediately in first person ("Я...", "Мы...") in the "${stylePreset.title}" tone.
- CRITICAL AFTER LINE 2: After this mutual name greeting in Lines 1–2, do NOT keep repeating ${host1Name}'s or ${host2Name}'s names inside the dialogue sentences—keep everything natural first-person ("я", "мы", "ты")!`;
  } else if (isBilingual) {
    openingRule = `MANDATORY PERSONALIZED GREETING & OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name}): MUST begin word-for-word with "Всем привет, мы на подкасте, сегодня поболтаем!", greet ${host2Name} directly by name (e.g., "Привет, ${host2Name}!"), and introduce the bilingual material in first person in the "${stylePreset.title}" vibe, naturally keeping English titles/terms in English.
- Line 2 (${host2Name}): MUST greet ${host1Name} back by name (e.g., "Привет, ${host1Name}!") and jump right into the discussion in first person, seamlessly blending Russian and English where appropriate.
- CRITICAL AFTER LINE 2: After this mutual name greeting in Lines 1–2, do NOT keep repeating ${host1Name}'s or ${host2Name}'s names inside the dialogue sentences!`;
  } else if (targetLanguage === 'Slovak') {
    openingRule = `MANDATORY PERSONALIZED GREETING & OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name}): Begin with "Ahojte všetci, sme na podcaste, dnes si pokecáme!", greet ${host2Name} by name ("Ahoj, ${host2Name}!"), and introduce the photo/topic in first person.
- Line 2 (${host2Name}): Greet ${host1Name} back by name ("Ahoj, ${host1Name}!") and jump right in.
- After Lines 1–2, keep everything first-person without repeating names inside the sentences.`;
  } else {
    openingRule = `MANDATORY PERSONALIZED GREETING & OPENING (FIRST CHUNK ONLY):
- Line 1 (${host1Name}): Begin with "Hey everyone, we're on the podcast, let's chat today!", greet ${host2Name} by name ("Hey ${host2Name}!"), and introduce what we're looking at/discussing in first person.
- Line 2 (${host2Name}): Greet ${host1Name} back by name ("Hey ${host1Name}!") and jump right in.
- After Lines 1–2, keep everything first-person without repeating names inside the sentences.`;
  }

  const languageRule = isBilingual
    ? `6. BILINGUAL MIXED RUSSIAN + ENGLISH MODE:
- Write a genuinely bilingual RU + EN dialogue matching the languages of the source file!
- Speak Russian parts and commentary in natural Russian (Cyrillic script).
- Speak English parts, English headings, English phrases, technical terms, product names, quotes, and English passages strictly in English (Latin script) — NEVER transliterate English words into Cyrillic (never write "дизайн-систем" or "бэкенд" when the source writes "Design System" or "backend"; keep the actual English words in English!).
- If the source alternates between Russian and English sections or embeds English words inside Russian sentences (or vice versa), both hosts naturally voice Russian segments in Russian and English words/sentences in English with smooth transitions.
- Leave clean spaces around English words inside Russian sentences and do NOT wrap abbreviations or translations in parentheses or brackets.`
    : `6. Output EXCLUSIVELY in ${targetLanguage}.`;

  const personaSystemInstruction = isTrainingMode
    ? [
        `You are an expert technical & maritime training scriptwriter designing audio lessons for active memorization.`,
        `TRAINING PARAMETERS:`,
        `- Roles: ${host1Name} is the experienced Instructor/Trainer; ${host2Name} is the attentive Trainee/Co-host learning the material.`,
        `- Tone & Fidelity: "${stylePreset.title}" + "${fidelityPreset.title}".`,
        `CRITICAL TRAINING & MEMORIZATION RULES:`,
        `1. STRICTLY ON-TOPIC ("БЕЗ ВОДЫ И БОЛТОВНИ"): Zero empty small talk, zero unrelated stories, zero filler banter. Every single sentence must teach, clarify, repeat, or test a real fact from the source.`,
        `2. 100% FACTUAL ACCURACY: Stick strictly to the rules, procedures, terms, numbers, limits, and checklists in the source material. Never invent rules or numbers.`,
        `3. ACTIVE REPETITION FOR MEMORY: Teach one concept/step at a time using a 3-step memory loop: (a) ${host1Name} explains the rule/term clearly and states exact numbers/steps; (b) ${host2Name} repeats the key rule/steps/numbers back aloud in clear wording to reinforce memory ("То есть, повторяю для себя: ..."); (c) ${host1Name} confirms and repeats the exact core takeaway one more time ("Верно. Зафиксируем ещё раз: ...").`,
        `4. ORAL RECALL CHECKS: Every 2–3 concepts, ${host1Name} asks a short check question ("Быстрая проверка: что делаем первым, если...?") and ${host2Name} answers crisply before moving on. In the final part, end with a concise "Финальное закрепление" recapping all critical rules and numbers.`,
        `5. CLEAR SPOKEN PACING & NO STAGE DIRECTIONS: Write clear, measured sentences suitable for steady medium-paced listening. Never use parentheses, brackets, or asterisks like "(пауза)" because TTS reads everything aloud. Keep first-person dialogue without repeating names after Lines 1–2.`,
        languageRule,
        `7. REQUIRED FORMAT: Strictly one turn per line using "${host1Name}: [spoken dialogue]" or "${host2Name}: [spoken dialogue]" with no extra headings or markdown.`,
        systemInstruction?.trim() || '',
      ]
        .filter(Boolean)
        .join('\n\n')
    : [
        `You are an expert first-person dialogue & podcast scriptwriter.`,
        `INDEPENDENT DIALOGUE PARAMETERS:`,
        `- Tone & Vocabulary Style ("Стиль диалога"): "${stylePreset.title}" (${stylePreset.subtitle}). ${stylePreset.personaDirective}`,
        `- Text Fidelity ("Верность тексту"): "${fidelityPreset.title}" (${fidelityPreset.subtitle}). ${fidelityPreset.fidelityDirective}`,
        `CRITICAL CONVERSATIONAL RULES FOR ALL MODES:`,
        `1. NATURAL CONVERSATIONAL RHYTHM: Never sound dry, like a textbook, or like a report. Use lively interruptions, questions between hosts, emotional reactions, smooth transitions, rhetorical questions, humor, and storytelling.`,
        `2. NO COMPRESSION OR SKIPPING: Do NOT compress or abbreviate the source material. Unpack every nuance through natural back-and-forth turns, reactions, examples, and commentary so the dialogue hits the full target word count.`,
        `3. FACTUAL INTEGRITY: Keep real facts from the source accurate; clearly frame any invented tangent, comparison, or exaggeration as an opinion or joke, never as a fact from the source.`,
        `4. STRICTLY FIRST-PERSON ("от первого лица"): Both speakers talk directly as "я / мы" (or "I / we"). Never narrate in the third person ("${host1Name} говорит...", etc.).`,
        `5. NO STAGE DIRECTIONS OR REPEATED NAMES: Never put parentheses, brackets, or asterisks like "(смеётся)" or "[пауза]" because TTS reads everything aloud. After the initial greeting in Lines 1–2, do NOT call each other by name repeatedly inside spoken lines.`,
        languageRule,
        `7. REQUIRED FORMAT: Strictly one turn per line using "${host1Name}: [spoken dialogue]" or "${host2Name}: [spoken dialogue]" with no extra headings or markdown.`,
        systemInstruction?.trim() || '',
      ]
        .filter(Boolean)
        .join('\n\n');

  const usePermissiveSafety =
    Boolean(allowNsfw) || dialogueStyle === 'explicit' || dialogueStyle === 'unhinged';

  const generatedParts: string[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunkText = chunks[i];
    const isFirstChunk = i === 0;
    const isLastChunk = i === chunks.length - 1;
    const previousTail =
      generatedParts.length > 0
        ? generatedParts[generatedParts.length - 1]
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .slice(-4)
            .join('\n')
        : '';

    const lengthTargetNote = `LENGTH TARGET FOR THIS SECTION: Write approximately ${perChunkTargetWords}–${perChunkTargetWords + 120} words of spoken dialogue (roughly 14 to 22 substantive, lively turns) so the audio achieves the intended episode duration without rushing.`;

    const chunkGuidance =
      chunks.length === 1
        ? `${openingRule}\n${lengthTargetNote}\nCover the entire source material thoroughly and end with a natural podcast wrap-up.`
        : isFirstChunk
        ? `${openingRule}\n${lengthTargetNote}\nThis is Part 1 of ${chunks.length}. Cover this entire section thoroughly without cutting corners and leave the conversation flowing forward (do NOT wrap up the episode yet).`
        : isLastChunk
        ? `CONTINUATION (Final Part ${i + 1} of ${chunks.length}):
Previous dialogue lines (continue seamlessly without re-introducing or greeting again!):
${previousTail}

${lengthTargetNote}
Continue mid-conversation cleanly from the previous turn, cover every detail of this final section according to the "${fidelityPreset.title}" fidelity rule and "${stylePreset.title}" style, and finish with a natural closing sign-off.`
        : `CONTINUATION (Part ${i + 1} of ${chunks.length}):
Previous dialogue lines (continue seamlessly without re-introducing or greeting again!):
${previousTail}

${lengthTargetNote}
Continue mid-conversation cleanly, cover this entire section thoroughly according to the "${fidelityPreset.title}" fidelity and "${stylePreset.title}" style, and keep momentum flowing into the next part without wrapping up yet.`;

    const prompt = `
      Write an alive, engaging two-host dialogue in ${languageLabelForPrompt}.

      STYLE: ${stylePreset.title} — ${stylePreset.subtitle}
      FIDELITY: ${fidelityPreset.title} — ${fidelityPreset.subtitle}

      HOSTS:
      - ${host1Name} (Male voice)
      - ${host2Name} (Female voice)

      ${chunkGuidance}

      SOURCE SECTION (${i + 1}/${chunks.length}):
      ${chunkText}

      REQUIRED OUTPUT FORMAT (strictly one turn per line):
      ${host1Name}: [Line of spoken dialogue]
      ${host2Name}: [Line of spoken dialogue]
    `;

    const response = await generateContentWithRetry(getAi(), {
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: personaSystemInstruction,
        safetySettings: getSafetySettings(usePermissiveSafety),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const chunkScript = (response.text || '').trim();
    if (chunkScript) {
      generatedParts.push(chunkScript);
    }
  }

  let fullScript = generatedParts.join('\n');
  let currentScriptWords = countWordsLocal(fullScript);

  if (currentScriptWords < minTotalWords && chunks.length > 0) {
    const missingWords = Math.min(800, Math.max(250, targetTotalWords - currentScriptWords));
    const tailLines = fullScript
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(-4)
      .join('\n');

    const expandPrompt = `
      The current podcast dialogue in ${languageLabelForPrompt} is slightly too brief (${currentScriptWords} words instead of ~${targetTotalWords} words).
      Continue seamlessly after these final lines (do NOT greet again, do NOT repeat earlier points), adding roughly ${missingWords} more words of rich, lively back-and-forth commentary, deeper reactions, and nuanced observations grounded in the source, ending with a natural closing sign-off.

      Previous lines:
      ${tailLines}

      Source reference:
      ${safeText.slice(-3000)}

      REQUIRED OUTPUT FORMAT (strictly one turn per line):
      ${host1Name}: [Line of spoken dialogue]
      ${host2Name}: [Line of spoken dialogue]
    `;

    try {
      const expandRes = await generateContentWithRetry(getAi(), {
        model: 'gemini-4-hydrogen',
        contents: expandPrompt,
        config: {
          systemInstruction: personaSystemInstruction,
          safetySettings: getSafetySettings(usePermissiveSafety),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const extraLines = (expandRes.text || '').trim();
      if (extraLines && countWordsLocal(extraLines) >= 40) {
        fullScript = `${fullScript}\n${extraLines}`;
      }
    } catch {
      // Keep original fullScript if expansion fails
    }
  }

  return fullScript;
};

const STANDARD_VOICES = ['Fenrir', 'Puck', 'Charon', 'Kore', 'Zephyr', 'Aoede'];

const escapeRegExp = (str: string) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const cleanSpokenDialogueLine = (raw: string): string => {
  return raw
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\*[^*]*\*/g, ' ')
    .replace(/^[\s\-–—]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
};

export const generatePodcastAudioServer = async (params: {
  script: string;
  host1Voice: string;
  host2Voice: string;
  host1Name: string;
  host2Name: string;
  dialogueStyle?: PodcastStyleId;
  fidelity?: PodcastFidelityId;
  podcastLanguage?: PodcastLanguage;
}): Promise<{ audioBase64: string; mimeType: string }> => {
  ensureApiKey();
  const {
    script,
    host1Voice,
    host2Voice,
    host1Name,
    host2Name,
    dialogueStyle = 'standard',
    fidelity,
    podcastLanguage,
  } = params;
  const effectiveAudioStyleId =
    fidelity === 'training' || dialogueStyle === 'training' ? 'training' : dialogueStyle;
  const stylePreset = getPodcastStyleById(effectiveAudioStyleId);

  const hasCyrillic = /[а-яА-ЯёЁ]/.test(script);
  const hasLatin = /[a-zA-Z]{2,}/.test(script);
  const isBilingualScript = podcastLanguage === 'Bilingual' || (hasCyrillic && hasLatin);

  const formatHostStyle = (baseStyle: string) =>
    isBilingualScript
      ? `${baseStyle}. Bilingual Russian and English speaker: pronounce Russian words naturally in native Russian and English words or phrases clearly in native English.`
      : baseStyle;

  const mapVoice = (voiceName: string, defaultFallback: string) =>
    STANDARD_VOICES.includes(voiceName) ? voiceName : defaultFallback;

  const apiVoice1 = mapVoice(host1Voice, 'Fenrir');
  const apiVoice2 = mapVoice(host2Voice, 'Kore');

  const speaker1 = (host1Name || 'Алекс').trim();
  const rawSpeaker2 = (host2Name || 'София').trim();
  const speaker2 = rawSpeaker2.toLowerCase() === speaker1.toLowerCase() ? `${rawSpeaker2} 2` : rawSpeaker2;

  const lines = script.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const h1Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{0,2}(?:${escapeRegExp(speaker1)}|Ведущий\\s*1|Host\\s*1|Speaker\\s*1)\\s*:?\\*{0,2}\\s*:?\\s*(.+)$`,
    'i'
  );
  const h2Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{0,2}(?:${escapeRegExp(speaker2)}|Ведущ(?:ий|ая)\\s*2|Host\\s*2|Speaker\\s*2)\\s*:?\\*{0,2}\\s*:?\\s*(.+)$`,
    'i'
  );
  const strictH1Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{0,2}(?:${escapeRegExp(speaker1)}|Ведущий\\s*1|Host\\s*1|Speaker\\s*1)\\*{0,2}\\s*:\\s*(.+)$`,
    'i'
  );
  const strictH2Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{0,2}(?:${escapeRegExp(rawSpeaker2)}|Ведущ(?:ий|ая)\\s*2|Host\\s*2|Speaker\\s*2)\\*{0,2}\\s*:\\s*(.+)$`,
    'i'
  );
  const boldColonH1Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{2}(?:${escapeRegExp(speaker1)}|Ведущий\\s*1|Host\\s*1|Speaker\\s*1):\\*{2}\\s*(.+)$`,
    'i'
  );
  const boldColonH2Regex = new RegExp(
    `^(?:\\d+\\.\\s*)?\\*{2}(?:${escapeRegExp(rawSpeaker2)}|Ведущ(?:ий|ая)\\s*2|Host\\s*2|Speaker\\s*2):\\*{2}\\s*(.+)$`,
    'i'
  );
  const genericSpeakerRegex = /^\*{0,2}([^:\n]{1,40})\*{0,2}\s*:\s*(.+)$/;
  void h1Regex;
  void h2Regex;

  const customSpeakerMap = new Map<string, 1 | 2>();
  const parts: Array<{ text: string; speechMetadata: { speaker: string; style?: string } }> = [];

  for (const line of lines) {
    const m1 = line.match(strictH1Regex) || line.match(boldColonH1Regex);
    if (m1) {
      const spoken = cleanSpokenDialogueLine(m1[1]);
      if (spoken) {
        parts.push({
          text: spoken,
          speechMetadata: { speaker: speaker1, style: formatHostStyle(stylePreset.ttsStyleHost1) },
        });
      }
      continue;
    }
    const m2 = line.match(strictH2Regex) || line.match(boldColonH2Regex);
    if (m2) {
      const spoken = cleanSpokenDialogueLine(m2[1]);
      if (spoken) {
        parts.push({
          text: spoken,
          speechMetadata: { speaker: speaker2, style: formatHostStyle(stylePreset.ttsStyleHost2) },
        });
      }
      continue;
    }

    // Support arbitrary custom names written directly in the script (e.g. "Иван: ...", "Ольга: ...")
    const mg = line.match(genericSpeakerRegex);
    if (mg && !/^https?$/i.test(mg[1].trim())) {
      const rawSpeaker = mg[1].trim().toLowerCase();
      let assigned = customSpeakerMap.get(rawSpeaker);
      if (!assigned) {
        assigned = customSpeakerMap.size % 2 === 0 ? 1 : 2;
        customSpeakerMap.set(rawSpeaker, assigned);
      }
      const spoken = cleanSpokenDialogueLine(mg[2]);
      if (spoken) {
        parts.push({
          text: spoken,
          speechMetadata: {
            speaker: assigned === 1 ? speaker1 : speaker2,
            style: formatHostStyle(
              assigned === 1 ? stylePreset.ttsStyleHost1 : stylePreset.ttsStyleHost2
            ),
          },
        });
      }
      continue;
    }

    const spokenFallback = cleanSpokenDialogueLine(line);
    if (spokenFallback) {
      if (parts.length > 0) {
        parts[parts.length - 1].text += ` ${spokenFallback}`;
      } else {
        parts.push({
          text: spokenFallback,
          speechMetadata: { speaker: speaker1, style: formatHostStyle(stylePreset.ttsStyleHost1) },
        });
      }
    }
  }

  if (parts.length === 0) {
    parts.push({
      text: cleanSpokenDialogueLine(script) || script,
      speechMetadata: { speaker: speaker1, style: formatHostStyle(stylePreset.ttsStyleHost1) },
    });
  }

  const findWavDataStart = (buf: Buffer): number => {
    if (buf.length < 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') return 0;
    const dataIdx = buf.indexOf('data', 12, 'ascii');
    if (dataIdx >= 12 && dataIdx + 8 <= buf.length) {
      return dataIdx + 8;
    }
    return 44;
  };

  const concatWavBuffers = (wavBuffers: Buffer[]): Buffer => {
    if (wavBuffers.length === 1) return wavBuffers[0];
    const first = wavBuffers[0];
    const firstDataStart = findWavDataStart(first);
    if (firstDataStart === 0) {
      return Buffer.concat(wavBuffers);
    }
    const header = Buffer.from(first.subarray(0, firstDataStart));
    const dataSizeOffset = firstDataStart - 4;
    const pcmSlices = wavBuffers.map((buf) => {
      const start = findWavDataStart(buf);
      return start > 0 ? buf.subarray(start) : buf;
    });
    const totalPcmLen = pcmSlices.reduce((sum, b) => sum + b.length, 0);
    header.writeUInt32LE(header.length - 8 + totalPcmLen, 4);
    header.writeUInt32LE(totalPcmLen, dataSizeOffset);
    return Buffer.concat([header, ...pcmSlices]);
  };

  type TtsPart = { text: string; speechMetadata: { speaker: string; style?: string } };
  const batches: TtsPart[][] = [];
  let currentBatch: TtsPart[] = [];
  let currentChars = 0;

  for (const part of parts) {
    if (currentBatch.length > 0 && currentChars + part.text.length > 2400) {
      batches.push(currentBatch);
      currentBatch = [];
      currentChars = 0;
    }
    currentBatch.push(part);
    currentChars += part.text.length;
  }
  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  let selectedTtsModel: 'gemini-3.8-flash-tts' | 'gemini-3.8-flash-lite-tts' =
    Date.now() < flashTtsDailyQuotaUntil ? 'gemini-3.8-flash-lite-tts' : 'gemini-3.8-flash-tts';

  const wavBuffers: Buffer[] = [];
  for (let bIdx = 0; bIdx < batches.length; bIdx++) {
    const batch = batches[bIdx];
    if (bIdx > 0) await sleep(350);
    const response = await generateContentWithRetry(getTtsAi(), {
      model: selectedTtsModel,
      contents: [{ role: 'user', parts: batch as any }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: speaker1,
                voiceConfig: { prebuiltVoiceConfig: { voiceName: apiVoice1 } },
              },
              {
                speaker: speaker2,
                voiceConfig: { prebuiltVoiceConfig: { voiceName: apiVoice2 } },
              },
            ],
          },
        },
      },
    });

    if (Date.now() < flashTtsDailyQuotaUntil) {
      selectedTtsModel = 'gemini-3.8-flash-lite-tts';
    }

    const audioPart = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    const chunkB64 = audioPart?.inlineData?.data;
    if (chunkB64) {
      wavBuffers.push(Buffer.from(chunkB64, 'base64'));
    }
  }

  if (wavBuffers.length === 0) {
    throw new Error('No audio content generated.');
  }

  const combinedWav = concatWavBuffers(wavBuffers);
  return { audioBase64: combinedWav.toString('base64'), mimeType: 'audio/wav' };
};

export const generateSpeechServer = async (params: {
  text: string;
  voiceName?: string;
  language?: string;
}): Promise<{ audioBase64: string; mimeType: string }> => {
  ensureApiKey();
  const { text, voiceName = 'Puck', language } = params;
  const safeVoice = STANDARD_VOICES.includes(voiceName) ? voiceName : 'Puck';
  const speechChunks = splitSourceIntoChunks(text, 2400);

  const concatWavBuffers = (wavBuffers: Buffer[]): Buffer => {
    if (wavBuffers.length === 1) return wavBuffers[0];
    const header = Buffer.from(wavBuffers[0].subarray(0, 44));
    const pcmSlices = wavBuffers.map((buf) => (buf.length > 44 ? buf.subarray(44) : buf));
    const totalPcmLen = pcmSlices.reduce((sum, b) => sum + b.length, 0);
    header.writeUInt32LE(36 + totalPcmLen, 4);
    header.writeUInt32LE(totalPcmLen, 40);
    return Buffer.concat([header, ...pcmSlices]);
  };

  const wavBuffers: Buffer[] = [];
  for (let i = 0; i < speechChunks.length; i++) {
    if (i > 0) await sleep(200);
    const chunk = speechChunks[i];
    const hasCyrillic = /[а-яА-ЯёЁ]/.test(chunk);
    const hasLatin = /[a-zA-Z]{2,}/.test(chunk);
    const isMixed = language === 'Bilingual' || (hasCyrillic && hasLatin);
    const promptText = isMixed
      ? `Speak naturally in both Russian and English (pronouncing Russian words in native Russian and English words clearly in native English):\n\n${chunk}`
      : language && language.toLowerCase() !== 'english'
      ? `Say in ${language}:\n\n${chunk}`
      : chunk;

    const response = await generateContentWithRetry(getTtsAi(), {
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [{ text: promptText }],
        },
      ],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: safeVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      wavBuffers.push(Buffer.from(base64Audio, 'base64'));
    }
  }

  if (wavBuffers.length === 0) {
    throw new Error('No audio generated.');
  }

  const combinedWav = concatWavBuffers(wavBuffers);
  return { audioBase64: combinedWav.toString('base64'), mimeType: 'audio/wav' };
};

export const generateImageServer = async (params: {
  prompt: string;
  aspectRatio?: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { prompt, aspectRatio = '1:1', allowNsfw } = params;

  const response = await getImageAi().models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      imageConfig: { aspectRatio },
      safetySettings: getSafetySettings(allowNsfw),
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if ((part as any).thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType || 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  throw new Error('No image generated.');
};

export const editImageServer = async (params: {
  base64Data: string;
  mimeType: string;
  prompt: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { base64Data, mimeType, prompt, allowNsfw } = params;

  const response = await getImageAi().models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: prompt },
      ],
    },
    config: {
      safetySettings: getSafetySettings(allowNsfw),
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if ((part as any).thought) continue;
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType || 'image/png';
      return `data:${mime};base64,${part.inlineData.data}`;
    }
  }
  throw new Error('No image generated from edit.');
};

export const extractEmailContentServer = async (params: {
  base64Data: string;
  mimeType: string;
  allowNsfw?: boolean;
}): Promise<EmailContent> => {
  ensureApiKey();
  const { base64Data, mimeType, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Data } },
        { text: 'Extract the email content. Return JSON with keys: sender, recipient, subject, body, originalLanguage.' },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      safetySettings: getSafetySettings(allowNsfw),
    },
  });
  return JSON.parse(response.text || '{}');
};

export const extractTextFromYouTubeServer = async (params: {
  url: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<{ text: string; sourceUrls: string[] }> => {
  ensureApiKey();
  const { url, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Provide a detailed transcript or summary of this YouTube video: ${url}. Return the content in ${language}.`,
    config: {
      tools: [{ googleSearch: {} }],
      safetySettings: getSafetySettings(allowNsfw),
    },
  });

  const text = response.text || 'Could not extract content.';
  const sourceUrls: string[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    for (const chunk of chunks) {
      if ((chunk as any).web?.uri) {
        sourceUrls.push((chunk as any).web.uri);
      }
    }
  }
  return { text, sourceUrls };
};

export const translateTextServer = async (params: {
  text: string;
  targetLanguage: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, targetLanguage, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Translate the following text to ${targetLanguage}:\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const transcribeAudioServer = async (params: {
  base64Audio: string;
  mimeType: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { base64Audio, mimeType, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-3.5-transcribe',
    contents: {
      parts: [
        { inlineData: { mimeType, data: base64Audio } },
        { text: 'Transcribe this audio.' },
      ],
    },
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const cleanTextForSpeechServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Clean this text for speech synthesis (remove citations, weird formatting, URLs, etc.):\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || text;
};

export const summarizeTextServer = async (params: {
  text: string;
  type: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, type, language, allowNsfw } = params;
  let prompt = `Summarize the following text in ${language}. `;
  if (type === 'bullet_points') prompt += 'Use bullet points.';
  else if (type === 'short') prompt += 'Keep it very short and concise.';
  else if (type === 'paragraph') prompt += 'Write a single cohesive paragraph.';

  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `${prompt}\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const extractEntitiesServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Extract entities (Person, Organization, Location, Date, etc.) from the text. Return a JSON array of objects with 'name', 'type', and 'mentions' (list of strings).\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '[]';
};

export const generateQuizServer = async (params: {
  text: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Generate a quiz based on the text in ${language}. Return JSON with questions, options, and correct answer.\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const simplifyTextServer = async (params: {
  text: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Rewrite this text to be easily understood by a 5-year-old, in ${language}:\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const generateMindMapServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Create a Mermaid.js mindmap code for this text. Return only the code block.\n\n${text}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return (response.text || '').replace(/```mermaid/g, '').replace(/```/g, '');
};

export const extractStructuredDataServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Extract tabular data or form fields from the text. Return a JSON array of objects with 'type' ('table' or 'form_field') and 'data'.\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  try {
    return JSON.parse(response.text || '[]');
  } catch {
    return [];
  }
};

export const analyzeSentimentAndToneServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Analyze sentiment and tone. Return JSON with overallSentiment (POSITIVE, NEGATIVE, NEUTRAL, MIXED), score (0-1), magnitude, and dominantTone.\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  return JSON.parse(response.text || '{}');
};

export const extractCodeSnippetsServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Identify code snippets. Return JSON array with code, language, and explanation.\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  try {
    return JSON.parse(response.text || '[]');
  } catch {
    return [];
  }
};

export const generateContentFromPromptServer = async (params: {
  text: string;
  prompt: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text, prompt, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Context: ${text}\n\nTask: ${prompt}\n\nOutput Language: ${language}`,
    config: { safetySettings: getSafetySettings(allowNsfw) },
  });
  return response.text || '';
};

export const extractKeyInsightsServer = async (params: {
  text: string;
  language: Language;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { text, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Extract key insights. Return JSON array with title, summary, importance (HIGH/MEDIUM/LOW). Language: ${language}\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  try {
    return JSON.parse(response.text || '[]');
  } catch {
    return [];
  }
};

export const compareDocumentsServer = async (params: {
  text1: string;
  text2: string;
  language: Language;
  allowNsfw?: boolean;
}): Promise<string> => {
  ensureApiKey();
  const { text1, text2, language, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Compare these two documents. Highlight similarities, differences, and unique points. Language: ${language}.\n\nDoc 1:\n${text1}\n\nDoc 2:\n${text2}`,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      safetySettings: getSafetySettings(allowNsfw),
    },
  });
  return response.text || '';
};

export const analyzeAndImproveEmailReplyServer = async (params: {
  draft: string;
  originalEmail: EmailContent;
  language: Language;
  systemInstruction?: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { draft, originalEmail, language, systemInstruction, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Original Email:\n${JSON.stringify(originalEmail)}\n\nDraft Reply:\n${draft}\n\nAnalyze the reply and provide an improved version in ${language}. Return JSON with originalReply, improvedReply, suggestions (array of strings).`,
    config: {
      responseMimeType: 'application/json',
      systemInstruction: systemInstruction || undefined,
      safetySettings: getSafetySettings(allowNsfw),
    },
  });
  return JSON.parse(response.text || '{}');
};

export const generateKnowledgeGraphServer = async (params: {
  text: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { text, allowNsfw } = params;
  const response = await generateContentWithRetry(getAi(), {
    model: 'gemini-4-hydrogen',
    contents: `Create a knowledge graph from this text. Return JSON with 'nodes' (id, label, type) and 'edges' (source, target, relationship).\n\n${text}`,
    config: { responseMimeType: 'application/json', safetySettings: getSafetySettings(allowNsfw) },
  });
  try {
    return JSON.parse(response.text || '{"nodes":[], "edges":[]}');
  } catch {
    return { nodes: [], edges: [] };
  }
};

export const mapBudgetToThinkingLevel = (budget: number): ThinkingLevel => {
  if (budget <= 4096) return ThinkingLevel.LOW;
  if (budget <= 12288) return ThinkingLevel.MEDIUM;
  if (budget <= 24576) return ThinkingLevel.HIGH;
  return ThinkingLevel.XHIGH;
};

export const streamThinkingContentServer = async (params: {
  prompt: string;
  budget: number;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { prompt, budget, allowNsfw } = params;
  const thinkingLevel = mapBudgetToThinkingLevel(budget);
  return getAi().models.generateContentStream({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel },
      safetySettings: getSafetySettings(allowNsfw),
    },
  });
};

export const streamChatMessageServer = async (params: {
  contextText: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  message: string;
  systemInstruction?: string;
  allowNsfw?: boolean;
}) => {
  ensureApiKey();
  const { contextText, history, message, systemInstruction, allowNsfw } = params;

  const formattedHistory: Content[] = [
    { role: 'user', parts: [{ text: `Here is the context document:\n${contextText}` }] },
    { role: 'model', parts: [{ text: "Understood. I'm ready to answer questions about this document." }] },
    ...history.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    })),
  ];

  const chat = getAi().chats.create({
    model: 'gemini-4-hydrogen',
    config: {
      systemInstruction: systemInstruction || undefined,
      safetySettings: getSafetySettings(allowNsfw),
    },
    history: formattedHistory,
  });

  return chat.sendMessageStream({ message });
};

export const connectLiveSessionServer = (params: {
  systemInstruction?: string;
  onOpen: () => void;
  onMessage: (message: LiveServerMessage) => void;
  onError: (error: unknown) => void;
  onClose: (event: unknown) => void;
}) => {
  ensureApiKey();
  return getLiveAi().live.connect({
    model: 'gemini-4-live',
    callbacks: {
      onopen: params.onOpen,
      onmessage: params.onMessage,
      onerror: params.onError,
      onclose: params.onClose,
    },
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
      systemInstruction: params.systemInstruction || undefined,
    },
  });
};
