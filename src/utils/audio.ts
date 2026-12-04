import type { GeneratedAudioClip } from "../types/studio";

export function formatTimecode(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "00:00";
  const rounded = Math.floor(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatFileSize(bytes: number, numberLocale = "en-US"): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  const mb = bytes / (1024 * 1024);
  const formatted = mb.toLocaleString(numberLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} MB`;
}

export function formatClockTime(timestamp: number, numberLocale = "en-US"): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(numberLocale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readAscii(view: DataView, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length && offset + i < view.byteLength; i++) {
    out += String.fromCharCode(view.getUint8(offset + i));
  }
  return out;
}

/**
 * Extracts normalized waveform amplitude peaks directly from a WAV ArrayBuffer
 * (16-bit PCM mono/stereo) without requiring a resumed AudioContext.
 */
export async function extractWavPeaks(
  blob: Blob,
  barCount = 68
): Promise<{ peaks: number[]; durationSeconds: number }> {
  const fallbackPeaks = Array.from({ length: barCount }, (_, i) => {
    const wave = Math.sin(i * 0.42) * 0.25 + Math.cos(i * 0.19) * 0.18 + 0.45;
    return Math.min(0.95, Math.max(0.14, wave));
  });

  try {
    const buffer = await blob.arrayBuffer();
    if (buffer.byteLength < 44) {
      return { peaks: fallbackPeaks, durationSeconds: 0 };
    }

    const view = new DataView(buffer);
    if (readAscii(view, 0, 4) !== "RIFF" || readAscii(view, 8, 4) !== "WAVE") {
      return { peaks: fallbackPeaks, durationSeconds: 0 };
    }

    let offset = 12;
    let numChannels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let dataOffset = 44;
    let dataSize = buffer.byteLength - 44;

    while (offset + 8 <= buffer.byteLength) {
      const chunkId = readAscii(view, offset, 4);
      const chunkSize = view.getUint32(offset + 4, true);
      if (chunkId === "fmt " && offset + 24 <= buffer.byteLength) {
        numChannels = Math.max(1, view.getUint16(offset + 10, true));
        sampleRate = Math.max(8000, view.getUint32(offset + 12, true));
        bitsPerSample = Math.max(8, view.getUint16(offset + 22, true));
      } else if (chunkId === "data") {
        dataOffset = offset + 8;
        dataSize = Math.min(chunkSize, buffer.byteLength - dataOffset);
        break;
      }
      if (chunkSize === 0 && offset + 8 >= buffer.byteLength) break;
      offset += 8 + chunkSize + (chunkSize % 2);
    }

    const bytesPerSample = bitsPerSample / 8;
    const frameStride = bytesPerSample * numChannels;
    const totalFrames = Math.floor(dataSize / frameStride);
    const durationSeconds = totalFrames / sampleRate;

    if (totalFrames <= 0 || bitsPerSample !== 16) {
      return { peaks: fallbackPeaks, durationSeconds };
    }

    const rawPeaks: number[] = [];
    const framesPerBar = Math.max(1, Math.floor(totalFrames / barCount));
    const step = Math.max(1, Math.floor(framesPerBar / 64));

    let globalMax = 0.001;
    for (let bar = 0; bar < barCount; bar++) {
      const startFrame = bar * framesPerBar;
      const endFrame =
        bar === barCount - 1
          ? totalFrames
          : Math.min(totalFrames, startFrame + framesPerBar);

      let sumSquares = 0;
      let peak = 0;
      let count = 0;
      for (let f = startFrame; f < endFrame; f += step) {
        const bytePos = dataOffset + f * frameStride;
        if (bytePos + 2 > buffer.byteLength) break;
        const sample = Math.abs(view.getInt16(bytePos, true) / 32768);
        if (sample > peak) peak = sample;
        sumSquares += sample * sample;
        count++;
      }

      const rms = count > 0 ? Math.sqrt(sumSquares / count) : 0;
      const blended = rms * 0.65 + peak * 0.35;
      if (blended > globalMax) globalMax = blended;
      rawPeaks.push(blended);
    }

    const peaks = rawPeaks.map((val) => {
      const normalized = val / globalMax;
      // Soft gamma curve so quieter natural pauses remain subtly visible
      const curved = Math.pow(normalized, 0.72);
      return Math.min(1, Math.max(0.08, curved));
    });

    return { peaks, durationSeconds };
  } catch {
    return { peaks: fallbackPeaks, durationSeconds: 0 };
  }
}

interface ParsedWavChunk {
  numChannels: number;
  sampleRate: number;
  bitsPerSample: number;
  pcmBytes: Uint8Array;
}

function parseWavBuffer(buffer: ArrayBuffer): ParsedWavChunk {
  if (buffer.byteLength < 44) {
    throw new Error("Audio WAV chunk is too short to merge.");
  }
  const view = new DataView(buffer);
  if (readAscii(view, 0, 4) !== "RIFF" || readAscii(view, 8, 4) !== "WAVE") {
    throw new Error("Audio payload is not a valid RIFF WAV file.");
  }

  let offset = 12;
  let numChannels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let dataOffset = 44;
  let dataSize = buffer.byteLength - 44;

  while (offset + 8 <= buffer.byteLength) {
    const chunkId = readAscii(view, offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === "fmt " && offset + 24 <= buffer.byteLength) {
      numChannels = Math.max(1, view.getUint16(offset + 10, true));
      sampleRate = Math.max(8000, view.getUint32(offset + 12, true));
      bitsPerSample = Math.max(8, view.getUint16(offset + 22, true));
    } else if (chunkId === "data") {
      dataOffset = offset + 8;
      dataSize = Math.min(chunkSize, buffer.byteLength - dataOffset);
      break;
    }
    if (chunkSize === 0 && offset + 8 >= buffer.byteLength) break;
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  const blockAlign = numChannels * (bitsPerSample / 8);
  const alignedSize = dataSize - (dataSize % Math.max(1, blockAlign));

  return {
    numChannels,
    sampleRate,
    bitsPerSample,
    pcmBytes: new Uint8Array(buffer, dataOffset, alignedSize),
  };
}

function writeAscii(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i++) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

function applyBoundaryMicroFade(
  pcmBytes: Uint8Array,
  sampleRate: number,
  numChannels: number,
  fadeMs = 4
): Uint8Array {
  const copy = new Uint8Array(pcmBytes.length);
  copy.set(pcmBytes);

  const frameBytes = numChannels * 2; // 16-bit PCM
  const totalFrames = Math.floor(copy.length / frameBytes);
  const fadeFrames = Math.min(
    Math.floor((sampleRate * fadeMs) / 1000),
    Math.floor(totalFrames / 4)
  );
  if (fadeFrames <= 1) return copy;

  const view = new DataView(copy.buffer, copy.byteOffset, copy.byteLength);

  for (let f = 0; f < fadeFrames; f++) {
    const gainIn = f / fadeFrames;
    const gainOut = (fadeFrames - 1 - f) / fadeFrames;
    const tailFrame = totalFrames - fadeFrames + f;

    for (let ch = 0; ch < numChannels; ch++) {
      const inPos = (f * numChannels + ch) * 2;
      const inSample = view.getInt16(inPos, true);
      view.setInt16(inPos, Math.round(inSample * gainIn), true);

      const outPos = (tailFrame * numChannels + ch) * 2;
      const outSample = view.getInt16(outPos, true);
      view.setInt16(outPos, Math.round(outSample * gainOut), true);
    }
  }

  return copy;
}

function resamplePcm16Mono(
  source: Uint8Array,
  srcRate: number,
  dstRate: number
): Uint8Array {
  if (srcRate === dstRate || source.length < 4) return source;
  const srcView = new DataView(source.buffer, source.byteOffset, source.byteLength);
  const srcSamples = Math.floor(source.length / 2);
  const dstSamples = Math.max(1, Math.round((srcSamples * dstRate) / srcRate));
  const out = new Uint8Array(dstSamples * 2);
  const outView = new DataView(out.buffer);
  const ratio = (srcSamples - 1) / Math.max(1, dstSamples - 1);

  for (let i = 0; i < dstSamples; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = srcView.getInt16(idx * 2, true);
    const s1 = srcView.getInt16(Math.min(srcSamples - 1, idx + 1) * 2, true);
    outView.setInt16(i * 2, Math.round(s0 + (s1 - s0) * frac), true);
  }
  return out;
}

/**
 * Merges multiple unary WAV blobs into a single continuous RIFF WAV file,
 * stripping inner headers, applying tiny click-free boundary micro-fades,
 * and inserting natural silence pauses between chunks.
 */
export async function mergeWavBlobs(
  entries: Array<{ blob: Blob; pauseBeforeMs: number }>
): Promise<{ blob: Blob; durationSeconds: number }> {
  if (entries.length === 0) {
    throw new Error("No audio chunks available to merge.");
  }

  if (entries.length === 1) {
    const singleBuf = await entries[0].blob.arrayBuffer();
    const parsed = parseWavBuffer(singleBuf);
    const byteRate =
      parsed.sampleRate * parsed.numChannels * (parsed.bitsPerSample / 8);
    return {
      blob: entries[0].blob,
      durationSeconds: byteRate > 0 ? parsed.pcmBytes.length / byteRate : 0,
    };
  }

  const parsedParts: Array<{ pcm: Uint8Array; pauseBeforeMs: number }> = [];
  let targetRate = 24000;
  let targetChannels = 1;
  let targetBits = 16;

  for (let i = 0; i < entries.length; i++) {
    const buf = await entries[i].blob.arrayBuffer();
    const parsed = parseWavBuffer(buf);

    if (i === 0) {
      targetRate = parsed.sampleRate;
      targetChannels = parsed.numChannels;
      targetBits = parsed.bitsPerSample;
    }

    let pcm = parsed.pcmBytes;
    if (
      targetBits === 16 &&
      parsed.bitsPerSample === 16 &&
      targetChannels === 1 &&
      parsed.numChannels === 1 &&
      parsed.sampleRate !== targetRate
    ) {
      pcm = resamplePcm16Mono(pcm, parsed.sampleRate, targetRate);
    }

    if (targetBits === 16) {
      pcm = applyBoundaryMicroFade(pcm, targetRate, targetChannels, 4);
    }

    parsedParts.push({
      pcm,
      pauseBeforeMs: i === 0 ? 0 : Math.max(0, entries[i].pauseBeforeMs),
    });
  }

  const blockAlign = targetChannels * (targetBits / 8);
  const byteRate = targetRate * blockAlign;

  let totalDataBytes = 0;
  const segments: Uint8Array[] = [];

  for (const part of parsedParts) {
    if (part.pauseBeforeMs > 0) {
      const pauseFrames = Math.round((targetRate * part.pauseBeforeMs) / 1000);
      const silenceBytes = pauseFrames * blockAlign;
      if (silenceBytes > 0) {
        segments.push(new Uint8Array(silenceBytes)); // zero-filled PCM silence
        totalDataBytes += silenceBytes;
      }
    }
    segments.push(part.pcm);
    totalDataBytes += part.pcm.length;
  }

  const output = new Uint8Array(44 + totalDataBytes);
  const headerView = new DataView(output.buffer);
  writeAscii(headerView, 0, "RIFF");
  headerView.setUint32(4, 36 + totalDataBytes, true);
  writeAscii(headerView, 8, "WAVE");
  writeAscii(headerView, 12, "fmt ");
  headerView.setUint32(16, 16, true); // PCM fmt chunk size
  headerView.setUint16(20, 1, true); // Linear PCM
  headerView.setUint16(22, targetChannels, true);
  headerView.setUint32(24, targetRate, true);
  headerView.setUint32(28, byteRate, true);
  headerView.setUint16(32, blockAlign, true);
  headerView.setUint16(34, targetBits, true);
  writeAscii(headerView, 36, "data");
  headerView.setUint32(40, totalDataBytes, true);

  let writeOffset = 44;
  for (const seg of segments) {
    output.set(seg, writeOffset);
    writeOffset += seg.length;
  }

  return {
    blob: new Blob([output], { type: "audio/wav" }),
    durationSeconds: byteRate > 0 ? totalDataBytes / byteRate : 0,
  };
}

export function downloadAudioClip(clip: GeneratedAudioClip): void {
  const stamp = new Date(clip.createdAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  const datePart = `${stamp.getFullYear()}${pad(stamp.getMonth() + 1)}${pad(
    stamp.getDate()
  )}-${pad(stamp.getHours())}${pad(stamp.getMinutes())}${pad(stamp.getSeconds())}`;
  const slug = clip.voicePresetId.replace(/[^a-z0-9-]/gi, "");
  const filename = `uipm-translator-${slug}-${datePart}.wav`;

  const link = document.createElement("a");
  link.href = clip.audioUrl;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
