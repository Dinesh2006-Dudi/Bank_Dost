import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;

// Audio TTS requires v1beta endpoint (gemini-3.8-flash-lite-tts).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
}

const MAX_CACHE_ENTRIES = 40;
const ttsCache = new Map<string, CachedAudio>();

function getCachedAudio(key: string): CachedAudio | undefined {
  const existing = ttsCache.get(key);
  if (!existing) return undefined;
  // Refresh LRU order
  ttsCache.delete(key);
  ttsCache.set(key, existing);
  return existing;
}

function setCachedAudio(key: string, value: CachedAudio): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

function sanitizeSpeechText(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const body = req.body as {
        text?: unknown;
        lang?: unknown;
        isFraud?: unknown;
      };

      if (typeof body?.text !== 'string') {
        res.status(400).json({ error: 'Missing text for voice synthesis.' });
        return;
      }

      const text = sanitizeSpeechText(body.text);
      if (!text) {
        res.status(400).json({ error: 'Text cannot be empty.' });
        return;
      }

      const lang: 'te' | 'en' = body.lang === 'te' ? 'te' : 'en';
      const isFraud = Boolean(body.isFraud);

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'Voice service key is not configured.' });
        return;
      }

      const cacheKey = `${lang}:${isFraud ? 'fraud' : 'normal'}:${text}`;
      const cached = getCachedAudio(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const style = isFraud
        ? lang === 'te'
          ? 'Urgent, firm, very clear protective Telugu female voice warning an elderly person about a bank OTP scam. Speak steadily with crisp pauses so every word is understood immediately.'
          : 'Urgent, firm, very clear protective Indian English female voice warning an elderly person about a bank OTP scam. Speak steadily with crisp pauses so every word is understood immediately.'
        : lang === 'te'
        ? 'Warm, gentle, crystal-clear Telugu female banking assistant speaking slowly and kindly to an elderly family member. Clear pronunciation, natural pauses between sentences, reassuring tone.'
        : 'Warm, gentle, crystal-clear Indian English female banking assistant speaking slowly and kindly to an elderly family member. Clear pronunciation, natural pauses between sentences, reassuring tone.';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: lang === 'te' ? 'te-IN' : 'en-IN',
              voice: 'Kore',
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'Voice audio was not returned.' });
        return;
      }

      const result: CachedAudio = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };

      setCachedAudio(cacheKey, result);
      res.json(result);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to generate clear voice.';
      console.error('TTS error:', message);
      res.status(500).json({ error: 'Unable to generate clear voice right now.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bank Dost server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
