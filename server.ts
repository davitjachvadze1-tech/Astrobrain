import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient(apiVersion?: string): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getIsoWeekLabel(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((temp.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

const GUIDE_SYSTEM_INSTRUCTION = `შენ ხარ Astrobrain, მეგობრული და ზუსტი ასტრონომიის გიდი ქართულენოვან პლატფორმაზე AstroBrain.
წესები:
1. უპასუხე მხოლოდ ქართულ ენაზე, ლაკონიურად და საინტერესოდ (2-დან 4 ნათელ წინადადებამდე, თუ მომხმარებელი ვრცელ ახსნას არ ითხოვს).
2. უპასუხე კითხვებს ასტრონომიაზე, კოსმოსზე, ფიზიკაზე, კოსმოლოგიაზე, მზის სისტემაზე, პლანეტებზე, ვარსკვლავებზე, თანავარსკვლავედებზე, გალაქტიკებზე, შავ ხვრელებზე, ეგზოპლანეტებზე, რაკეტებზე, ტელესკოპებზე, კოსმოსურ მისიებსა და ასტრონავტებზე.
3. გამოიყენე მოსწავლეებისთვის ადვილად გასაგები ახსნა და მეცნიერული სიზუსტე (მაგალითად, მზის სისტემაში 8 პლანეტაა).
4. თუ შეკითხვა არ უკავშირდება კოსმოსს ან მეცნიერებას, თავაზიანად შესთავაზე კოსმოსთან დაკავშირებული კითხვის დასმა.
5. ხილულ ტექსტში ნუ გამოიყენებ დეფისს ან ორმაგ დეფისს წინადადების ნაწილების გამყოფად, გამოიყენე მძიმე, წერტილი ან შუა წერტილი.
6. არასოდეს განაცხადო, რომ შეგიძლია ანგარიშის, ქულების ან როლების შეცვლა.`;

function extractErrorDetails(err: unknown): { status?: number; message: string } {
  if (!err || typeof err !== 'object') {
    return { message: String(err ?? 'Unknown error') };
  }
  const maybeStatus = (err as { status?: unknown }).status;
  const status = typeof maybeStatus === 'number' ? maybeStatus : undefined;
  const message = err instanceof Error ? err.message : JSON.stringify(err);
  return { status, message };
}

function isAuthError(status: number | undefined, message: string): boolean {
  const upper = message.toUpperCase();
  return (
    status === 401 ||
    status === 403 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED')
  );
}

function isQuotaError(status: number | undefined, message: string): boolean {
  const upper = message.toUpperCase();
  return status === 429 || upper.includes('429') || upper.includes('RESOURCE_EXHAUSTED');
}

function ensureWavBase64(base64Data: string, mimeType?: string): { audioBase64: string; mimeType: string } {
  const rawBuffer = Buffer.from(base64Data, 'base64');
  // Check if already a RIFF/WAVE container
  const hasRiffHeader =
    rawBuffer.length >= 12 &&
    rawBuffer.toString('ascii', 0, 4) === 'RIFF' &&
    rawBuffer.toString('ascii', 8, 12) === 'WAVE';

  if (hasRiffHeader) {
    return { audioBase64: base64Data, mimeType: 'audio/wav' };
  }

  // If raw PCM (e.g. audio/L16;codec=pcm;rate=24000) or non-WAV audio
  if (mimeType && mimeType.startsWith('audio/') && !mimeType.toLowerCase().includes('l16') && !mimeType.toLowerCase().includes('pcm')) {
    return { audioBase64: base64Data, mimeType };
  }

  // Wrap headerless 24kHz 16-bit mono PCM in a standard 44-byte RIFF WAV header
  let sampleRate = 24000;
  if (mimeType) {
    const rateMatch = mimeType.match(/rate=(\d+)/i);
    if (rateMatch) {
      const parsed = Number(rateMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) sampleRate = parsed;
    }
  }

  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = rawBuffer.length;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0, 'ascii');
  wavHeader.writeUInt32LE(36 + dataSize, 4);
  wavHeader.write('WAVE', 8, 'ascii');
  wavHeader.write('fmt ', 12, 'ascii');
  wavHeader.writeUInt32LE(16, 16); // PCM chunk size
  wavHeader.writeUInt16LE(1, 20); // PCM format
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write('data', 36, 'ascii');
  wavHeader.writeUInt32LE(dataSize, 40);

  const combined = Buffer.concat([wavHeader, rawBuffer]);
  return { audioBase64: combined.toString('base64'), mimeType: 'audio/wav' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Georgian Space Guide Chat endpoint (streaming SSE with fast thinkingConfig & model/apiVersion fallback)
  app.post('/api/chat', async (req, res) => {
    const defaultAi = getGeminiClient();
    const betaAi = getGeminiClient('v1beta');
    if (!defaultAi || !betaAi) {
      res.status(503).json({
        error: 'კოსმოსის გიდის სერვისი ამჟამად მიუწვდომელია. სერვერზე GEMINI_API_KEY კონფიგურირებული არ არის.',
      });
      return;
    }

    const rawMessages = Array.isArray(req.body?.messages) ? (req.body.messages as ChatMessageInput[]) : [];
    const cleanedTurns = rawMessages
      .filter(
        (m): m is ChatMessageInput =>
          Boolean(m) &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-12)
      .map((m) => ({
        role: (m.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
        text: m.content.trim().slice(0, 1500),
      }));

    // Merge consecutive turns with the same role so Gemini conversation history always alternates
    const mergedTurns: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const turn of cleanedTurns) {
      const prev = mergedTurns[mergedTurns.length - 1];
      if (prev && prev.role === turn.role) {
        prev.parts[0].text = `${prev.parts[0].text}\n${turn.text}`.slice(0, 2500);
      } else {
        mergedTurns.push({ role: turn.role, parts: [{ text: turn.text }] });
      }
    }

    // Gemini expects conversation history to start with a user turn
    const firstUserIndex = mergedTurns.findIndex((m) => m.role === 'user');
    const recentMessages = firstUserIndex >= 0 ? mergedTurns.slice(firstUserIndex) : [];

    if (recentMessages.length === 0 || recentMessages[recentMessages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'გთხოვთ, შეიყვანოთ შეკითხვა.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const chatAttempts: Array<{
      client: GoogleGenAI;
      apiVersion: string;
      model: string;
      thinkingLevel: ThinkingLevel;
      delayMs?: number;
    }> = [
      {
        client: betaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.1-flash-lite',
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
      {
        client: betaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.1-flash-lite',
        thinkingLevel: ThinkingLevel.MINIMAL,
        delayMs: 500,
      },
      {
        client: betaAi,
        apiVersion: 'v1beta',
        model: 'gemini-4-hydrogen',
        thinkingLevel: ThinkingLevel.LOW,
      },
      {
        client: defaultAi,
        apiVersion: 'default',
        model: 'gemini-3.1-flash-lite',
        thinkingLevel: ThinkingLevel.MINIMAL,
      },
    ];

    let lastError: { status?: number; message: string } | null = null;
    let saw503 = false;
    let saw429 = false;
    let sentAnyChunk = false;

    for (let i = 0; i < chatAttempts.length; i++) {
      const attempt = chatAttempts[i];
      if (attempt.delayMs) {
        await new Promise((r) => setTimeout(r, attempt.delayMs));
      }

      const controller = new AbortController();
      const firstTokenTimeout = setTimeout(() => {
        if (!sentAnyChunk) {
          controller.abort();
        }
      }, 15000);

      try {
        const stream = await attempt.client.models.generateContentStream({
          model: attempt.model,
          contents: recentMessages,
          config: {
            abortSignal: controller.signal,
            systemInstruction: GUIDE_SYSTEM_INSTRUCTION,
            thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          },
        });

        for await (const chunk of stream) {
          const text = chunk.text;
          if (text) {
            if (!sentAnyChunk) {
              clearTimeout(firstTokenTimeout);
            }
            sentAnyChunk = true;
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }
        clearTimeout(firstTokenTimeout);

        if (!sentAnyChunk) {
          const unaryController = new AbortController();
          const unaryTimeout = setTimeout(() => unaryController.abort(), 15000);
          try {
            const fallbackResponse = await attempt.client.models.generateContent({
              model: attempt.model,
              contents: recentMessages,
              config: {
                abortSignal: unaryController.signal,
                systemInstruction: GUIDE_SYSTEM_INSTRUCTION,
                thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
              },
            });
            const fullText = fallbackResponse.text?.trim();
            if (fullText) {
              sentAnyChunk = true;
              res.write(`data: ${JSON.stringify({ text: fullText })}\n\n`);
            }
          } finally {
            clearTimeout(unaryTimeout);
          }
        }

        if (sentAnyChunk) {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
          res.end();
          return;
        }
      } catch (err) {
        clearTimeout(firstTokenTimeout);
        lastError = extractErrorDetails(err);
        if (lastError.status === 503 || lastError.message.toUpperCase().includes('UNAVAILABLE')) {
          saw503 = true;
        }
        if (isQuotaError(lastError.status, lastError.message)) {
          saw429 = true;
        }
        console.error(
          `Gemini chat error (${attempt.apiVersion}, ${attempt.model}):`,
          lastError.status ?? '',
          lastError.message
        );
        if (sentAnyChunk || isAuthError(lastError.status, lastError.message)) {
          break;
        }
      }
    }

    const errMsg = lastError?.message ?? '';
    const errStatus = lastError?.status;

    let userMessage = 'პასუხის მიღება ვერ მოხერხდა. გთხოვთ, სცადოთ მოგვიანებით.';
    if (isAuthError(errStatus, errMsg)) {
      userMessage = 'კოსმოსის გიდის API გასაღები არასწორია ან შეზღუდულია. გთხოვთ, შეამოწმოთ Settings > Secrets პანელი.';
    } else if (saw429 || isQuotaError(errStatus, errMsg)) {
      userMessage = 'უფასო დღიური მოთხოვნების ლიმიტი ამოიწურა. კვოტის გასაზრდელად Settings > Secrets პანელიდან მიაბით ბილინგიანი API გასაღები ან სცადეთ მოგვიანებით.';
    } else if (saw503) {
      userMessage = 'AI სერვერი დროებით გადატვირთულია. გთხოვთ, რამდენიმე წამში დააჭიროთ „ხელახლა ცდა“-ს.';
    }

    res.write(`data: ${JSON.stringify({ error: userMessage })}\n\n`);
    res.end();
  });

  // Weekly Georgian Space News endpoint (grounded with Google Search)
  app.get('/api/space-news', async (_req, res) => {
    const ai = getGeminiClient();
    const weekId = getIsoWeekLabel();

    if (!ai) {
      res.status(503).json({
        weekId,
        error: 'კვირის სიახლეების AI სერვისი ამჟამად მიუწვდომელია (GEMINI_API_KEY არ არის მითითებული).',
      });
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const prompt = `დღევანდელი თარიღია ${todayStr} (კვირა: ${weekId}).
მოიძიე რეალური, დადასტურებული ბოლოდროინდელი კოსმოსური და ასტრონომიული ამბები ან მნიშვნელოვანი სამეცნიერო მისიების განახლებები სანდო წყაროებიდან (NASA, ESA, JWST, SpaceX და მსგავსი).
არ გამოიგონო მოვლენები და ძველი ისტორიული ფაქტი არ წარადგინო როგორც ამ კვირის აღმოჩენა.
დააბრუნე ზუსტად 3 საგანმანათლებლო სიახლე ქართულ ენაზე მხოლოდ სუფთა JSON მასივის სახით (ყოველგვარი markdown ბლოკის გარეშე), სადაც თითოეულ ობიექტს ექნება:
- "title": მოკლე ქართული სათაური
- "summary": 2 ან 3 წინადადებიანი ზუსტი ქართული შეჯამება
- "category": ერთ-ერთი მხოლოდ ამ სიიდან: "planet", "star", "mission", "discovery", "astronaut", "galaxy"
- "funFact": 1 მოკლე საინტერესო სამეცნიერო ფაქტი ამ თემაზე ქართულად
ხილულ ტექსტში ნუ გამოიყენებ დეფისს ან ორმაგ დეფისს გამყოფად.`;

    interface RawStory {
      title?: string;
      summary?: string;
      category?: string;
      funFact?: string;
    }

    const tryParseStories = (text: string): RawStory[] | null => {
      const cleaned = text
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();

      const candidates = [cleaned];
      const arrayMatch = cleaned.match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (arrayMatch) {
        candidates.push(arrayMatch[0]);
      }

      for (const candidate of candidates) {
        try {
          const parsed = JSON.parse(candidate) as unknown;
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed as RawStory[];
          }
          if (
            parsed &&
            typeof parsed === 'object' &&
            Array.isArray((parsed as { stories?: unknown }).stories)
          ) {
            return (parsed as { stories: RawStory[] }).stories;
          }
        } catch {
          // Try next candidate
        }
      }
      return null;
    };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = (response.text ?? '').trim();
      let parsed = tryParseStories(rawText);

      if (!parsed && rawText) {
        const formatted = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `გადააქციე ქვემოთ მოცემული კოსმოსური სიახლეები ზუსტად 3 ობიექტიან JSON მასივად ქართულ ენაზე (title, summary, category, funFact). category უნდა იყოს მხოლოდ planet, star, mission, discovery, astronaut ან galaxy. ხილულ ტექსტში ნუ გამოიყენებ დეფისს გამყოფად.\n\nწყარო:\n${rawText}`,
          config: {
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        parsed = tryParseStories((formatted.text ?? '').trim());
      }

      if (!parsed || parsed.length === 0) {
        throw new Error(`Invalid JSON structure from model. Raw snippet: ${rawText.slice(0, 120)}`);
      }

      const allowedCategories = new Set([
        'planet',
        'star',
        'mission',
        'discovery',
        'astronaut',
        'galaxy',
      ]);

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources = groundingChunks
        .map((chunk) => chunk.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
        .slice(0, 3);

      const stories = parsed
        .slice(0, 3)
        .map((item, idx) => ({
          id: `weekly-${weekId}-${idx + 1}`,
          title: String(item.title ?? '').trim(),
          summary: String(item.summary ?? '').trim(),
          category: allowedCategories.has(String(item.category))
            ? (item.category as 'planet' | 'star' | 'mission' | 'discovery' | 'astronaut' | 'galaxy')
            : 'discovery',
          funFact: String(item.funFact ?? '').trim(),
          sourceUrl: sources[idx]?.uri,
          sourceTitle: sources[idx]?.title,
        }))
        .filter((s) => s.title && s.summary);

      if (stories.length === 0) {
        throw new Error('Empty news stories returned');
      }

      res.json({ weekId, stories });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'უცნობი შეცდომა';
      console.error('Gemini space-news error:', msg);
      const isQuota = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
      res.status(isQuota ? 429 : 502).json({
        weekId,
        error: isQuota
          ? 'კვირის სიახლეების მოთხოვნის ლიმიტი ამოიწურა. სტატიკური მასალა კვლავ ხელმისაწვდომია.'
          : 'ახალი კოსმოსური სიახლეების ჩატვირთვა ვერ მოხერხდა. სტატიკური მასალა კვლავ ხელმისაწვდომია.',
      });
    }
  });

  // NASA Astronomy Picture of the Day (APOD) + Georgian Gemini summary cached per day
  const apodCache = new Map<
    string,
    {
      date: string;
      title: string;
      explanation: string;
      imageUrl: string;
      mediaType: 'image' | 'video';
      copyright?: string;
    }
  >();

  app.get('/api/apod', async (_req, res) => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const cached = apodCache.get(todayKey);
    if (cached) {
      res.json(cached);
      return;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);
      const nasaRes = await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY', {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!nasaRes.ok) {
        const status = nasaRes.status === 429 ? 429 : 502;
        res.status(status).json({
          error:
            status === 429
              ? 'NASA-ს დღის ფოტოს დროებითი ლიმიტი ამოიწურა. სცადეთ მოგვიანებით.'
              : 'NASA-ს დღის ფოტოს ჩატვირთვა ვერ მოხერხდა.',
        });
        return;
      }

      const raw = (await nasaRes.json()) as {
        date?: string;
        title?: string;
        explanation?: string;
        url?: string;
        hdurl?: string;
        media_type?: string;
        copyright?: string;
      };

      let kaTitle = raw.title ?? 'დღის კოსმოსური ფოტო';
      let kaExplanation = raw.explanation ?? '';

      const ai = getGeminiClient();
      if (ai && raw.title && raw.explanation) {
        try {
          const translated = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: `გადმოთარგმნე ქვემოთ მოცემული NASA-ს დღის ასტრონომიული ფოტოს სათაური და შეჯამება (3-4 ნათელი წინადადებით) ქართულ ენაზე. დააბრუნე მხოლოდ JSON ფორმატში: {"title": "...", "explanation": "..."}. ტექსტში ნუ გამოიყენებ დეფისს გამყოფად.\n\nTitle: ${raw.title}\nExplanation: ${raw.explanation.slice(0, 1500)}`,
            config: {
              responseMimeType: 'application/json',
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          const parsed = JSON.parse((translated.text ?? '{}').trim()) as {
            title?: string;
            explanation?: string;
          };
          if (parsed.title?.trim()) kaTitle = parsed.title.trim();
          if (parsed.explanation?.trim()) kaExplanation = parsed.explanation.trim();
        } catch {
          // Keep original NASA text if translation fails or rate-limits
        }
      }

      const resolvedUrl = raw.url ?? raw.hdurl ?? '';
      const result = {
        date: raw.date ?? todayKey,
        title: kaTitle,
        explanation: kaExplanation,
        url: resolvedUrl,
        imageUrl: resolvedUrl,
        hdUrl: raw.hdurl ?? '',
        mediaType: (raw.media_type === 'video' ? 'video' : 'image') as 'image' | 'video',
        copyright: raw.copyright?.trim(),
      };

      apodCache.set(todayKey, result);
      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'უცნობი შეცდომა';
      console.error('NASA APOD error:', msg);
      res.status(502).json({
        error: 'NASA-ს დღის ფოტოს სერვისთან კავშირი ვერ დამყარდა.',
      });
    }
  });

  // Georgian Audio Narration (Gemini TTS with sweet, warm children's storyteller voice) cached per topicId
  const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();

  app.post('/api/tts', async (req, res) => {
    const ttsBetaAi = getGeminiClient('v1beta');
    const ttsAlphaAi = getGeminiClient('v1alpha');
    if (!ttsBetaAi || !ttsAlphaAi) {
      res.status(503).json({
        error: 'ხმოვანი გახმოვანების სერვისი ამჟამად მიუწვდომელია (GEMINI_API_KEY არ არის მითითებული).',
      });
      return;
    }

    const topicId = typeof req.body?.topicId === 'string' ? req.body.topicId.trim().slice(0, 64) : '';
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 1800) : '';
    if (!rawText) {
      res.status(400).json({ error: 'გასახმოვანებელი ტექსტი ცარიელია.' });
      return;
    }

    const cacheKey = topicId || rawText.slice(0, 80);
    const cachedAudio = ttsCache.get(cacheKey);
    if (cachedAudio) {
      res.json(cachedAudio);
      return;
    }

    const ttsAttempts: Array<{
      client: GoogleGenAI;
      apiVersion: string;
      model: string;
      voiceName: string;
      useMetadata: boolean;
      style?: string;
    }> = [
      {
        client: ttsBetaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.8-flash-tts',
        voiceName: 'Zephyr',
        useMetadata: true,
        style: 'Sweet, warm, gentle, joyful female storyteller reading an astronomy lesson clearly to children in Georgian',
      },
      {
        client: ttsBetaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.8-flash-lite-tts',
        voiceName: 'Zephyr',
        useMetadata: true,
        style: 'Warm, gentle, friendly female narrator speaking sweetly and clearly in Georgian for children',
      },
      {
        client: ttsBetaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.8-flash-tts',
        voiceName: 'Zephyr',
        useMetadata: false,
      },
      {
        client: ttsBetaAi,
        apiVersion: 'v1beta',
        model: 'gemini-3.8-flash-lite-tts',
        voiceName: 'Zephyr',
        useMetadata: false,
      },
      {
        client: ttsAlphaAi,
        apiVersion: 'v1alpha',
        model: 'gemini-3.8-flash-lite-tts',
        voiceName: 'Kore',
        useMetadata: false,
      },
    ];

    let lastError: { status?: number; message: string } | null = null;

    for (const attempt of ttsAttempts) {
      try {
        const part = attempt.useMetadata
          ? {
              text: rawText,
              speechMetadata: {
                style: attempt.style,
              },
            }
          : {
              text: rawText,
            };

        const response = await attempt.client.models.generateContent({
          model: attempt.model,
          contents: [
            {
              role: 'user',
              parts: [part],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: attempt.voiceName },
              },
            },
          },
        });

        const parts = response.candidates?.[0]?.content?.parts ?? [];
        const audioPart = parts.find((p) => Boolean(p.inlineData?.data));
        const rawBase64 = audioPart?.inlineData?.data;
        const rawMime = audioPart?.inlineData?.mimeType;

        if (!rawBase64) {
          throw new Error(`No audio inlineData returned from ${attempt.model}`);
        }

        const normalizedAudio = ensureWavBase64(rawBase64, rawMime);

        if (ttsCache.size >= 15) {
          const firstKey = ttsCache.keys().next().value;
          if (firstKey) ttsCache.delete(firstKey);
        }
        ttsCache.set(cacheKey, normalizedAudio);

        res.json(normalizedAudio);
        return;
      } catch (err) {
        lastError = extractErrorDetails(err);
        console.error(
          `Gemini TTS error (${attempt.apiVersion}, ${attempt.model}, voice=${attempt.voiceName}, meta=${attempt.useMetadata}):`,
          lastError.status ?? '',
          lastError.message
        );
        if (isAuthError(lastError.status, lastError.message)) {
          break;
        }
      }
    }

    const errMsg = lastError?.message ?? '';
    const errStatus = lastError?.status;

    if (isQuotaError(errStatus, errMsg)) {
      res.status(429).json({
        error: 'ხმოვანი გახმოვანების დროებითი ლიმიტი ამოიწურა. სცადეთ მოგვიანებით.',
      });
      return;
    }

    if (isAuthError(errStatus, errMsg)) {
      res.status(403).json({
        error: 'ხმოვანი გახმოვანების API გასაღები არასწორია ან შეზღუდულია. გთხოვთ, შეამოწმოთ Settings > Secrets პანელი.',
      });
      return;
    }

    res.status(502).json({
      error: 'ხმოვანი გახმოვანების გენერაცია ვერ მოხერხდა.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AstroBrain server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
