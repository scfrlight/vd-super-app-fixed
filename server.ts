import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import type { LiveServerMessage } from '@google/genai';
import {
  formatGeminiError,
  extractTextFromDocumentServer,
  generatePodcastScriptServer,
  generatePodcastAudioServer,
  generateSpeechServer,
  generateImageServer,
  editImageServer,
  extractEmailContentServer,
  extractTextFromYouTubeServer,
  translateTextServer,
  transcribeAudioServer,
  cleanTextForSpeechServer,
  summarizeTextServer,
  extractEntitiesServer,
  generateQuizServer,
  simplifyTextServer,
  generateMindMapServer,
  extractStructuredDataServer,
  analyzeSentimentAndToneServer,
  extractCodeSnippetsServer,
  generateContentFromPromptServer,
  extractKeyInsightsServer,
  compareDocumentsServer,
  analyzeAndImproveEmailReplyServer,
  generateKnowledgeGraphServer,
  streamThinkingContentServer,
  streamChatMessageServer,
  connectLiveSessionServer,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '50mb' }));

const sendError = (res: Response, error: unknown) => {
  const { status, message } = formatGeminiError(error);
  console.error('[Gemini API Error]', message);
  if (!res.headersSent) {
    res.status(status).json({ error: message });
  }
};

const setupSseHeaders = (res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
};

interface AsyncJob {
  status: 'pending' | 'done' | 'error';
  result?: unknown;
  error?: string;
  errorStatus?: number;
  createdAt: number;
  updatedAt: number;
}

const asyncJobs = new Map<string, AsyncJob>();
const JOB_TTL_MS = 60 * 60 * 1000;

const cleanupExpiredJobs = () => {
  const now = Date.now();
  for (const [id, job] of asyncJobs.entries()) {
    if (now - job.updatedAt > JOB_TTL_MS) {
      asyncJobs.delete(id);
    }
  }
};

const enqueueJob = (res: Response, runner: () => Promise<unknown>) => {
  cleanupExpiredJobs();
  const jobId = crypto.randomUUID();
  const now = Date.now();
  asyncJobs.set(jobId, { status: 'pending', createdAt: now, updatedAt: now });

  void runner()
    .then((result) => {
      const existing = asyncJobs.get(jobId);
      if (existing) {
        existing.status = 'done';
        existing.result = result;
        existing.updatedAt = Date.now();
      }
    })
    .catch((error) => {
      const { status, message } = formatGeminiError(error);
      console.error('[Gemini Job Error]', message);
      const existing = asyncJobs.get(jobId);
      if (existing) {
        existing.status = 'error';
        existing.error = message;
        existing.errorStatus = status;
        existing.updatedAt = Date.now();
      }
    });

  res.status(202).json({ jobId });
};

app.get('/api/gemini/jobs/:id', (req: Request, res: Response) => {
  cleanupExpiredJobs();
  const jobId = String(req.params.id || '');
  const job = asyncJobs.get(jobId);
  if (!job) {
    res.status(404).json({ error: 'Generation job not found or expired. Please try again.' });
    return;
  }
  if (job.status === 'pending') {
    job.updatedAt = Date.now();
    res.json({ status: 'pending' });
    return;
  }
  asyncJobs.delete(jobId);
  if (job.status === 'error') {
    res.json({ status: 'error', error: job.error || 'Generation failed.', errorStatus: job.errorStatus });
    return;
  }
  res.json({ status: 'done', result: job.result });
});

app.post('/api/gemini/extract', async (req: Request, res: Response) => {
  try {
    const { mimeType, base64Data, docxHtml, pptxContent } = req.body ?? {};
    if (typeof mimeType !== 'string' || (!base64Data && !docxHtml && !pptxContent)) {
      res.status(400).json({ error: 'Invalid document payload.' });
      return;
    }
    const text = await extractTextFromDocumentServer(req.body);
    res.json({ text });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/extract/start', (req: Request, res: Response) => {
  const { mimeType, base64Data, docxHtml, pptxContent } = req.body ?? {};
  if (typeof mimeType !== 'string' || (!base64Data && !docxHtml && !pptxContent)) {
    res.status(400).json({ error: 'Invalid document payload.' });
    return;
  }
  enqueueJob(res, async () => ({ text: await extractTextFromDocumentServer(req.body) }));
});

app.post('/api/gemini/podcast-script', async (req: Request, res: Response) => {
  try {
    const { text, targetLanguage, host1Name, host2Name } = req.body ?? {};
    if (typeof text !== 'string' || typeof targetLanguage !== 'string' || typeof host1Name !== 'string' || typeof host2Name !== 'string') {
      res.status(400).json({ error: 'Invalid podcast script parameters.' });
      return;
    }
    const script = await generatePodcastScriptServer(req.body);
    res.json({ script });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/podcast-script/start', (req: Request, res: Response) => {
  const { text, targetLanguage, host1Name, host2Name } = req.body ?? {};
  if (typeof text !== 'string' || typeof targetLanguage !== 'string' || typeof host1Name !== 'string' || typeof host2Name !== 'string') {
    res.status(400).json({ error: 'Invalid podcast script parameters.' });
    return;
  }
  enqueueJob(res, async () => ({ script: await generatePodcastScriptServer(req.body) }));
});

app.post('/api/gemini/podcast-audio', async (req: Request, res: Response) => {
  try {
    const { script, host1Voice, host2Voice, host1Name, host2Name } = req.body ?? {};
    if (typeof script !== 'string' || typeof host1Voice !== 'string' || typeof host2Voice !== 'string' || typeof host1Name !== 'string' || typeof host2Name !== 'string') {
      res.status(400).json({ error: 'Invalid podcast audio parameters.' });
      return;
    }
    const audio = await generatePodcastAudioServer(req.body);
    res.json(audio);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/podcast-audio/start', (req: Request, res: Response) => {
  const { script, host1Voice, host2Voice, host1Name, host2Name } = req.body ?? {};
  if (typeof script !== 'string' || typeof host1Voice !== 'string' || typeof host2Voice !== 'string' || typeof host1Name !== 'string' || typeof host2Name !== 'string') {
    res.status(400).json({ error: 'Invalid podcast audio parameters.' });
    return;
  }
  enqueueJob(res, () => generatePodcastAudioServer(req.body));
});

app.post('/api/gemini/tts', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech generation.' });
      return;
    }
    const audio = await generateSpeechServer(req.body);
    res.json(audio);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/tts/start', (req: Request, res: Response) => {
  const { text } = req.body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Text is required for speech generation.' });
    return;
  }
  enqueueJob(res, () => generateSpeechServer(req.body));
});

app.post('/api/gemini/image/generate', async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body ?? {};
    if (typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt is required for image generation.' });
      return;
    }
    const imageUrl = await generateImageServer(req.body);
    res.json({ imageUrl });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/image/edit', async (req: Request, res: Response) => {
  try {
    const { base64Data, mimeType, prompt } = req.body ?? {};
    if (typeof base64Data !== 'string' || typeof mimeType !== 'string' || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Image data, MIME type, and prompt are required.' });
      return;
    }
    const imageUrl = await editImageServer(req.body);
    res.json({ imageUrl });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/email/extract', async (req: Request, res: Response) => {
  try {
    const { base64Data, mimeType } = req.body ?? {};
    if (typeof base64Data !== 'string' || typeof mimeType !== 'string') {
      res.status(400).json({ error: 'Email image data and MIME type are required.' });
      return;
    }
    const email = await extractEmailContentServer(req.body);
    res.json(email);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/email/analyze-reply', async (req: Request, res: Response) => {
  try {
    const { draft, originalEmail, language } = req.body ?? {};
    if (typeof draft !== 'string' || !originalEmail || typeof language !== 'string') {
      res.status(400).json({ error: 'Draft, original email, and language are required.' });
      return;
    }
    const analysis = await analyzeAndImproveEmailReplyServer(req.body);
    res.json(analysis);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/youtube', async (req: Request, res: Response) => {
  try {
    const { url, language } = req.body ?? {};
    if (typeof url !== 'string' || !url.trim() || typeof language !== 'string') {
      res.status(400).json({ error: 'YouTube URL and language are required.' });
      return;
    }
    const result = await extractTextFromYouTubeServer(req.body);
    res.json(result);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/translate', async (req: Request, res: Response) => {
  try {
    const { text, targetLanguage } = req.body ?? {};
    if (typeof text !== 'string' || typeof targetLanguage !== 'string') {
      res.status(400).json({ error: 'Text and target language are required.' });
      return;
    }
    const translatedText = await translateTextServer(req.body);
    res.json({ text: translatedText });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/transcribe', async (req: Request, res: Response) => {
  try {
    const { base64Audio, mimeType } = req.body ?? {};
    if (typeof base64Audio !== 'string' || typeof mimeType !== 'string') {
      res.status(400).json({ error: 'Audio data and MIME type are required.' });
      return;
    }
    const text = await transcribeAudioServer(req.body);
    res.json({ text });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/clean-speech', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const cleaned = await cleanTextForSpeechServer(req.body);
    res.json({ text: cleaned });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/summarize', async (req: Request, res: Response) => {
  try {
    const { text, type, language } = req.body ?? {};
    if (typeof text !== 'string' || typeof type !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Text, summary type, and language are required.' });
      return;
    }
    const summary = await summarizeTextServer(req.body);
    res.json({ text: summary });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/entities', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const entities = await extractEntitiesServer(req.body);
    res.json({ text: entities });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/quiz', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body ?? {};
    if (typeof text !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Text and language are required.' });
      return;
    }
    const quiz = await generateQuizServer(req.body);
    res.json({ text: quiz });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/simplify', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body ?? {};
    if (typeof text !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Text and language are required.' });
      return;
    }
    const simplified = await simplifyTextServer(req.body);
    res.json({ text: simplified });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/mindmap', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const mindMap = await generateMindMapServer(req.body);
    res.json({ text: mindMap });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/structured-data', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const data = await extractStructuredDataServer(req.body);
    res.json({ data });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/sentiment', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const sentiment = await analyzeSentimentAndToneServer(req.body);
    res.json(sentiment);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/code-snippets', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const snippets = await extractCodeSnippetsServer(req.body);
    res.json({ snippets });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/generate-content', async (req: Request, res: Response) => {
  try {
    const { text, prompt, language } = req.body ?? {};
    if (typeof text !== 'string' || typeof prompt !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Text, prompt, and language are required.' });
      return;
    }
    const content = await generateContentFromPromptServer(req.body);
    res.json({ text: content });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/key-insights', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body ?? {};
    if (typeof text !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Text and language are required.' });
      return;
    }
    const insights = await extractKeyInsightsServer(req.body);
    res.json({ insights });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/compare', async (req: Request, res: Response) => {
  try {
    const { text1, text2, language } = req.body ?? {};
    if (typeof text1 !== 'string' || typeof text2 !== 'string' || typeof language !== 'string') {
      res.status(400).json({ error: 'Both documents and language are required.' });
      return;
    }
    const comparison = await compareDocumentsServer(req.body);
    res.json({ text: comparison });
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/knowledge-graph', async (req: Request, res: Response) => {
  try {
    const { text } = req.body ?? {};
    if (typeof text !== 'string') {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const graph = await generateKnowledgeGraphServer(req.body);
    res.json(graph);
  } catch (error) {
    sendError(res, error);
  }
});

app.post('/api/gemini/thinking/stream', async (req: Request, res: Response) => {
  const { prompt, budget, allowNsfw } = req.body ?? {};
  if (typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  setupSseHeaders(res);
  try {
    const stream = await streamThinkingContentServer({
      prompt,
      budget: typeof budget === 'number' ? budget : 2048,
      allowNsfw,
    });

    for await (const chunk of stream) {
      if (res.writableEnded) break;
      const chunkText = chunk.text;
      if (chunkText) {
        res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
      }
    }
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (error) {
    const { message } = formatGeminiError(error);
    console.error('[Gemini Thinking Stream Error]', message);
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

app.post('/api/gemini/chat/stream', async (req: Request, res: Response) => {
  const { contextText, history, message, systemInstruction, allowNsfw } = req.body ?? {};
  if (typeof contextText !== 'string' || typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Context text and message are required.' });
    return;
  }

  setupSseHeaders(res);
  try {
    const safeHistory = Array.isArray(history)
      ? history.filter(
          (item): item is { role: 'user' | 'model'; text: string } =>
            item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string'
        )
      : [];

    const stream = await streamChatMessageServer({
      contextText,
      history: safeHistory,
      message,
      systemInstruction: typeof systemInstruction === 'string' ? systemInstruction : undefined,
      allowNsfw,
    });

    for await (const chunk of stream) {
      if (res.writableEnded) break;
      const chunkText = chunk.text;
      if (chunkText) {
        res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
      }
    }
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  } catch (error) {
    const { message: errMsg } = formatGeminiError(error);
    console.error('[Gemini Chat Stream Error]', errMsg);
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
      res.end();
    }
  }
});

async function startServer() {
  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/live' });

  wss.on('connection', (clientWs) => {
    let session: Awaited<ReturnType<typeof connectLiveSessionServer>> | null = null;
    let isConnecting = false;
    let isClosed = false;
    const pendingAudioQueue: string[] = [];

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const startLiveSession = async (systemInstruction?: string) => {
      if (isConnecting || session || isClosed) return;
      isConnecting = true;
      try {
        const connectedSession = await connectLiveSessionServer({
          systemInstruction,
          onOpen: () => {
            safeSend({ connected: true });
          },
          onMessage: (message: LiveServerMessage) => {
            for (const part of message.serverContent?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({ audio: part.inlineData.data });
              }
            }
            if (message.serverContent?.interrupted) {
              safeSend({ interrupted: true });
            }
          },
          onError: (err) => {
            const { message } = formatGeminiError(err);
            safeSend({ error: message });
          },
          onClose: () => {
            safeSend({ closed: true });
          },
        });

        if (isClosed) {
          connectedSession.close();
          return;
        }

        session = connectedSession;
        while (pendingAudioQueue.length > 0 && session && !isClosed) {
          const audio = pendingAudioQueue.shift()!;
          session.sendRealtimeInput({
            audio: { data: audio, mimeType: 'audio/pcm;rate=16000' },
          });
        }
      } catch (error) {
        const { message } = formatGeminiError(error);
        console.error('[Gemini Live Error]', message);
        safeSend({ error: message });
        clientWs.close();
      } finally {
        isConnecting = false;
      }
    };

    clientWs.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          systemInstruction?: string;
          audio?: string;
        };

        if (msg.type === 'start') {
          void startLiveSession(typeof msg.systemInstruction === 'string' ? msg.systemInstruction : undefined);
          return;
        }

        if (typeof msg.audio === 'string' && msg.audio.length > 0) {
          if (!session && !isConnecting) {
            void startLiveSession();
          }
          if (session) {
            session.sendRealtimeInput({
              audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
            });
          } else {
            if (pendingAudioQueue.length < 50) {
              pendingAudioQueue.push(msg.audio);
            }
          }
        }
      } catch (error) {
        console.error('[WebSocket Message Error]', error);
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      pendingAudioQueue.length = 0;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close errors
        }
        session = null;
      }
    });
  });

  httpServer.requestTimeout = 0;
  httpServer.timeout = 0;
  httpServer.keepAliveTimeout = 65_000;
  httpServer.headersTimeout = 120_000;

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
