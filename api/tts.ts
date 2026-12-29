import { GoogleGenAI } from '@google/genai';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: (data?: string) => void;
}

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function sanitizeSpeechText(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  try {
    const rawBody =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const body = rawBody as {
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

    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.status(200).json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate clear voice.';
    console.error('Vercel TTS error:', message);
    res.status(500).json({ error: 'Unable to generate clear voice right now.' });
  }
}
