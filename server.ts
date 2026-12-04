import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_TEXT_LENGTH = 5000;
const TTS_MODEL = "gemini-3.8-flash-lite-tts";

// Dedicated v1beta client required for speechMetadata and speechConfig on @google/genai >= 3.x
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface VoicePresetConfig {
  primaryVoice: string;
  fallbackVoice: string;
  personaDirective: string;
}

const VOICE_PRESETS: Record<string, VoicePresetConfig> = {
  "male-deep": {
    primaryVoice: "Charon",
    fallbackVoice: "Fenrir",
    personaDirective:
      "Deep, resonant, grounded adult male baritone voice with a low pitch, rich chest resonance, poised breathing, and dignified authority suitable for documentaries, trailers, and formal narration.",
  },
  "male-light": {
    primaryVoice: "Puck",
    fallbackVoice: "Orus",
    personaDirective:
      "Light, warm, relaxed adult male voice with natural conversational clarity, approachable timbre, and effortless flow suitable for podcasts, casual narration, and educational content.",
  },
  "female-deep": {
    primaryVoice: "Kore",
    fallbackVoice: "Kore",
    personaDirective:
      "Mature, calm, poised adult female voice with a rich low-to-mid register, steady vocal control, and refined gravitas suitable for serious narration, news broadcasts, and dramatic scenes.",
  },
  "female-light": {
    primaryVoice: "Aoede",
    fallbackVoice: "Zephyr",
    personaDirective:
      "Light, bright, clear adult female voice with an expressive, natural, and lively tone suitable for friendly guides, lifestyle content, and engaging storytelling.",
  },
};

const PACE_DIRECTIVES: Record<string, string> = {
  slow: "Speak at a deliberately slow, unhurried, measured pace with slightly longer natural pauses at commas and sentence boundaries for maximum clarity and weight.",
  normal:
    "Speak at a natural native conversational reading pace with organic pauses, subtle breath cadence, and fluid phrase timing.",
  fast: "Speak at a brisk, crisp, energetic pace while preserving articulate native pronunciation and clear phrasing.",
};

const STYLE_DIRECTIVES: Record<string, string> = {
  natural:
    "Natural everyday delivery: authentic, relaxed, unforced, sounding like a real native speaker talking comfortably rather than stiff robotic reading.",
  dramatic:
    "Storytelling and dramatic delivery: expressive pitch modulation, evocative pacing, vivid emphasis on emotional words, and compelling narrative tension.",
  serious:
    "Serious and firm delivery: steady, disciplined, objective, confident, with crisp articulation and minimal playful inflection.",
  warm:
    "Warm and friendly delivery: gentle smile in the voice, welcoming, reassuring, empathetic, and pleasant to listen to.",
};

interface ChunkContext {
  index: number;
  total: number;
  followsParagraphBreak: boolean;
}

function buildStylePrompt(
  preset: VoicePresetConfig,
  paceKey: string,
  styleKey: string,
  chunkContext?: ChunkContext
): string {
  const paceDirective = PACE_DIRECTIVES[paceKey] ?? PACE_DIRECTIVES.normal;
  const styleDirective = STYLE_DIRECTIVES[styleKey] ?? STYLE_DIRECTIVES.natural;

  const parts = [
    preset.personaDirective,
    paceDirective,
    styleDirective,
    "CRITICAL NATIVE SPEECH RULE: Automatically detect the exact language of the text and speak it like an educated, fluent native speaker of that language—using authentic native phonology, stress, intonation, rhythm, breathing cadence, and natural pauses.",
    "STRICT VERBATIM RULE: Read the exact input text word-for-word, strictly verbatim. Do NOT translate, paraphrase, summarize, add greetings, add commentary, or insert any extra words before or after the text.",
  ];

  if (chunkContext && chunkContext.total > 1) {
    const positionNote =
      chunkContext.index === 1
        ? `This is segment 1 of ${chunkContext.total} in a single continuous long-form narration. Keep a steady baseline pitch, volume, and speaking energy so the next segment joins smoothly without abrupt ending drop-off.`
        : chunkContext.index === chunkContext.total
        ? `This is the final segment (${chunkContext.index} of ${chunkContext.total}) continuing a single long-form narration. Match the exact same steady baseline pitch, volume, voice character, and pacing seamlessly with no restart energy.`
        : `This is middle segment ${chunkContext.index} of ${chunkContext.total} in a single continuous long-form narration. Maintain the exact same steady baseline pitch, volume, voice character, and tempo from start to finish so it stitches seamlessly with adjacent segments.`;
    parts.push(
      `CONTINUITY RULE: ${positionNote} Never announce segment numbers or add transitional filler words.`
    );
  }

  return parts.join(" ");
}

function isRiffWav(buffer: Buffer): boolean {
  return (
    buffer.length >= 44 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WAVE"
  );
}

function wrapRawPcmToWav(
  pcmData: Buffer,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, 4, "ascii");
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write("WAVE", 8, 4, "ascii");
  header.write("fmt ", 12, 4, "ascii");
  header.writeUInt32LE(16, 16); // PCM fmt chunk size
  header.writeUInt16LE(1, 20); // Linear PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, 4, "ascii");
  header.writeUInt32LE(pcmData.length, 40);
  return Buffer.concat([header, pcmData]);
}

function parseWavDurationSeconds(wavBuffer: Buffer): number {
  if (!isRiffWav(wavBuffer)) return 0;

  let offset = 12;
  let byteRate = 48000; // default 24kHz * 1ch * 16bit
  let dataSize = Math.max(0, wavBuffer.length - 44);

  while (offset + 8 <= wavBuffer.length) {
    const chunkId = wavBuffer.subarray(offset, offset + 4).toString("ascii");
    const chunkSize = wavBuffer.readUInt32LE(offset + 4);
    if (chunkId === "fmt " && offset + 24 <= wavBuffer.length) {
      const parsedByteRate = wavBuffer.readUInt32LE(offset + 16);
      if (parsedByteRate > 0) byteRate = parsedByteRate;
    } else if (chunkId === "data") {
      dataSize = Math.min(chunkSize, wavBuffer.length - (offset + 8));
      break;
    }
    if (chunkSize === 0 && offset + 8 >= wavBuffer.length) break;
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  return byteRate > 0 ? dataSize / byteRate : 0;
}

function getErrorStatus(err: unknown): number {
  if (err && typeof err === "object") {
    const maybeErr = err as { status?: unknown; code?: unknown };
    if (typeof maybeErr.status === "number") return maybeErr.status;
    if (typeof maybeErr.code === "number") return maybeErr.code;
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return "An unexpected error occurred while processing the audio request.";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesizeWithVoice(
  text: string,
  styleInstruction: string,
  voiceName: string
): Promise<{ wavBuffer: Buffer; durationSeconds: number; voiceName: string }> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ttsAi.models.generateContent({
        model: TTS_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find(
        (p) => p.inlineData && typeof p.inlineData.data === "string" && p.inlineData.data.length > 0
      );

      if (!audioPart?.inlineData?.data) {
        throw new Error("EMPTY_AUDIO_RESPONSE");
      }

      const rawBytes = Buffer.from(audioPart.inlineData.data, "base64");
      // Unary gemini-3.8-flash-lite-tts returns a complete WAV file (RIFF header, 24kHz mono 16-bit).
      // Pass WAV untouched; only wrap if the payload is headerless PCM.
      const wavBuffer = isRiffWav(rawBytes) ? rawBytes : wrapRawPcmToWav(rawBytes);
      const durationSeconds = parseWavDurationSeconds(wavBuffer);

      return { wavBuffer, durationSeconds, voiceName };
    } catch (err) {
      lastError = err;
      const status = getErrorStatus(err);
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (isTransient && attempt < maxAttempts) {
        await sleep(650 * attempt);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string; code: string } {
  const status = getErrorStatus(err);
  const rawMessage = getErrorMessage(err);
  const upper = rawMessage.toUpperCase();

  if (rawMessage === "EMPTY_AUDIO_RESPONSE") {
    return {
      status: 502,
      code: "EMPTY_AUDIO",
      message:
        "No audio data was returned for this script. Check your text or try again shortly.",
    };
  }

  if (
    status === 403 ||
    upper.includes("API_KEY_INVALID") ||
    upper.includes("API KEY NOT VALID") ||
    upper.includes("PERMISSION_DENIED")
  ) {
    return {
      status: status === 403 ? 403 : 401,
      code: "AUTH_ERROR",
      message:
        "The Gemini API key is invalid or lacks permission. Please verify your key in Settings > Secrets.",
    };
  }

  if (status === 429 || upper.includes("RESOURCE_EXHAUSTED") || upper.includes("QUOTA")) {
    return {
      status: 429,
      code: "QUOTA_EXCEEDED",
      message:
        "Audio generation quota reached temporarily. Please wait a moment or switch to a billing-enabled key in Settings > Secrets.",
    };
  }

  if (status === 404 || upper.includes("NOT_FOUND")) {
    return {
      status: 404,
      code: "MODEL_NOT_FOUND",
      message:
        "The speech synthesis model was not found or is unavailable for this account.",
    };
  }

  if (status === 400 || upper.includes("INVALID_ARGUMENT")) {
    return {
      status: 400,
      code: "INVALID_REQUEST",
      message:
        "The script or voice settings could not be processed. Ensure the input contains valid text.",
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: "SYNTHESIS_FAILED",
    message:
      "Failed to generate audio right now. Please check your connection and try again.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/tts", async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        code: "MISSING_API_KEY",
        error:
          "The Gemini API key is not configured on the server. Please check Settings > Secrets.",
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawText = typeof body?.text === "string" ? body.text : "";
    const trimmedText = rawText.trim();
    const voicePresetId =
      typeof body?.voicePresetId === "string" ? body.voicePresetId : "male-deep";
    const pace = typeof body?.pace === "string" ? body.pace : "normal";
    const style = typeof body?.style === "string" ? body.style : "natural";

    if (!trimmedText) {
      res.status(400).json({
        code: "EMPTY_TEXT",
        error: "Please enter or paste a script before generating voice.",
      });
      return;
    }

    if (trimmedText.length > MAX_TEXT_LENGTH) {
      res.status(400).json({
        code: "TEXT_TOO_LONG",
        error: `Script chunk exceeds the maximum limit of ${MAX_TEXT_LENGTH.toLocaleString("en-US")} characters per request.`,
      });
      return;
    }

    const preset = VOICE_PRESETS[voicePresetId];
    if (!preset) {
      res.status(400).json({
        code: "INVALID_VOICE",
        error: "The selected voice preset is not recognized.",
      });
      return;
    }

    if (!PACE_DIRECTIVES[pace]) {
      res.status(400).json({
        code: "INVALID_PACE",
        error: "The selected speaking pace is invalid.",
      });
      return;
    }

    if (!STYLE_DIRECTIVES[style]) {
      res.status(400).json({
        code: "INVALID_STYLE",
        error: "The selected delivery style is invalid.",
      });
      return;
    }

    let chunkContext: ChunkContext | undefined;
    if (body?.chunkContext && typeof body.chunkContext === "object") {
      const ctx = body.chunkContext as Record<string, unknown>;
      const index = Number(ctx.index);
      const total = Number(ctx.total);
      if (
        Number.isInteger(index) &&
        Number.isInteger(total) &&
        total > 1 &&
        total <= 100 &&
        index >= 1 &&
        index <= total
      ) {
        chunkContext = {
          index,
          total,
          followsParagraphBreak: Boolean(ctx.followsParagraphBreak),
        };
      }
    }

    const styleInstruction = buildStylePrompt(preset, pace, style, chunkContext);

    try {
      let result: { wavBuffer: Buffer; durationSeconds: number; voiceName: string };
      try {
        result = await synthesizeWithVoice(
          trimmedText,
          styleInstruction,
          preset.primaryVoice
        );
      } catch (primaryErr) {
        const status = getErrorStatus(primaryErr);
        const msg = getErrorMessage(primaryErr).toLowerCase();
        const isVoiceRejected =
          status === 400 &&
          preset.fallbackVoice !== preset.primaryVoice &&
          (msg.includes("voice") || msg.includes("prebuilt"));

        if (isVoiceRejected) {
          result = await synthesizeWithVoice(
            trimmedText,
            styleInstruction,
            preset.fallbackVoice
          );
        } else {
          throw primaryErr;
        }
      }

      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Content-Length", String(result.wavBuffer.length));
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("X-Audio-Duration", result.durationSeconds.toFixed(3));
      res.setHeader("X-Voice-Name", result.voiceName);
      res.status(200).send(result.wavBuffer);
    } catch (err) {
      console.error("[TTS API Error]", err);
      const formatted = formatApiError(err);
      res.status(formatted.status).json({
        code: formatted.code,
        error: formatted.message,
      });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  const distDir = path.resolve(__dirname, "dist");

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UIPM Translator server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
