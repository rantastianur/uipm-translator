export interface ScriptChunk {
  index: number;
  text: string;
  followsParagraphBreak: boolean;
}

const DEFAULT_TARGET_MIN = 500;
const DEFAULT_TARGET_MAX = 700;
const MERGE_TAIL_MAX = 780;
const TINY_TAIL_THRESHOLD = 130;

// Common abbreviations whose trailing dot should not trigger a sentence break
const NON_BREAKING_ABBREV =
  /(?:^|\s)(?:dr|drs|ir|prof|h|hj|mr|mrs|ms|st|jr|sr|no|rp|jl|kec|kab|prov|hal|dkk|dst|dsb|dll|yth|an|s\.h|s\.e|s\.pd|s\.kom|m\.si|m\.hum|m\.sc|ph\.d|e\.g|i\.e|vs|etc|fig|vol|al)\.$/i;

function splitParagraphIntoSentences(paragraph: string): string[] {
  const normalized = paragraph.replace(/[ \t]+/g, " ").trim();
  if (!normalized) return [];

  const sentences: string[] = [];
  let start = 0;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    const isCjkEnd = ch === "。" || ch === "！" || ch === "？";
    const isArabicEnd = ch === "؟";
    const isLatinEnd = ch === "." || ch === "!" || ch === "?" || ch === "…";

    if (!isCjkEnd && !isArabicEnd && !isLatinEnd) continue;

    // Consume repeated punctuation (e.g. "...", "?!", "!!")
    let end = i;
    while (
      end + 1 < normalized.length &&
      /[.!?…？！。؟]/.test(normalized[end + 1])
    ) {
      end++;
    }

    // Consume optional closing quotes or brackets right after punctuation
    while (
      end + 1 < normalized.length &&
      /["'”’»」』）】\])]/.test(normalized[end + 1])
    ) {
      end++;
    }

    const nextChar = normalized[end + 1];

    if (isLatinEnd || isArabicEnd) {
      // Skip decimal numbers / version numbers like 3.14 or 1.000
      if (
        ch === "." &&
        i > 0 &&
        /\d/.test(normalized[i - 1]) &&
        nextChar !== undefined &&
        /\d/.test(nextChar)
      ) {
        i = end;
        continue;
      }

      // Require end-of-string or whitespace after Latin/Arabic punctuation
      if (nextChar !== undefined && !/\s/.test(nextChar)) {
        i = end;
        continue;
      }

      // Skip common abbreviations ending in a single period
      const candidate = normalized.slice(start, end + 1).trim();
      if (ch === "." && NON_BREAKING_ABBREV.test(candidate)) {
        i = end;
        continue;
      }
    }

    const segment = normalized.slice(start, end + 1).trim();
    if (segment) {
      sentences.push(segment);
    }

    // Advance past following whitespace
    let nextStart = end + 1;
    while (nextStart < normalized.length && /\s/.test(normalized[nextStart])) {
      nextStart++;
    }
    start = nextStart;
    i = nextStart - 1;
  }

  if (start < normalized.length) {
    const tail = normalized.slice(start).trim();
    if (tail) sentences.push(tail);
  }

  return sentences;
}

function splitOversizedSentence(sentence: string, maxLen: number): string[] {
  const trimmed = sentence.trim();
  if (trimmed.length <= maxLen) return [trimmed];

  // Try splitting on clause punctuation first (commas, semicolons, colons, dashes, CJK/Arabic commas)
  const clauseParts: string[] = [];
  const clauseRegex = /[^,;:—–、，؛]+(?:[,;:—–、，؛]+\s*|$)/g;
  let match: RegExpExecArray | null;
  while ((match = clauseRegex.exec(trimmed)) !== null) {
    const part = match[0].trim();
    if (part) clauseParts.push(part);
  }

  const packed: string[] = [];
  let buffer = "";

  const pushHardSplit = (longStr: string) => {
    let remaining = longStr.trim();
    while (remaining.length > maxLen) {
      // Prefer breaking on the last space within [maxLen * 0.55, maxLen]
      const searchSlice = remaining.slice(0, maxLen + 1);
      const lastSpace = searchSlice.lastIndexOf(" ");
      const breakAt =
        lastSpace >= Math.floor(maxLen * 0.5) ? lastSpace : maxLen;
      const head = remaining.slice(0, breakAt).trim();
      if (head) packed.push(head);
      remaining = remaining.slice(breakAt).trim();
    }
    if (remaining) {
      buffer = remaining;
    }
  };

  for (const part of clauseParts) {
    if (part.length > maxLen) {
      if (buffer) {
        packed.push(buffer);
        buffer = "";
      }
      pushHardSplit(part);
      continue;
    }

    const candidate = buffer ? `${buffer} ${part}` : part;
    if (candidate.length <= maxLen) {
      buffer = candidate;
    } else {
      if (buffer) packed.push(buffer);
      buffer = part;
    }
  }

  if (buffer) packed.push(buffer);
  return packed.length > 0 ? packed : [trimmed];
}

/**
 * Splits long multilingual text into natural paragraph/sentence-aligned chunks
 * targeting ~500-700 characters so TTS synthesis never cuts off or clips words.
 */
export function splitScriptIntoChunks(
  rawText: string,
  targetMin = DEFAULT_TARGET_MIN,
  targetMax = DEFAULT_TARGET_MAX
): ScriptChunk[] {
  const cleaned = rawText.replace(/\r\n?/g, "\n").trim();
  if (!cleaned) return [];

  if (cleaned.length <= targetMax) {
    return [{ index: 0, text: cleaned, followsParagraphBreak: false }];
  }

  // Separate into paragraphs by blank lines
  const paragraphs = cleaned
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\n+/g, " ").replace(/[ \t]+/g, " ").trim())
    .filter(Boolean);

  const chunks: ScriptChunk[] = [];
  let currentText = "";
  let currentFollowsParagraph = false;

  const flush = () => {
    const trimmed = currentText.trim();
    if (trimmed) {
      chunks.push({
        index: chunks.length,
        text: trimmed,
        followsParagraphBreak: currentFollowsParagraph,
      });
    }
    currentText = "";
    currentFollowsParagraph = false;
  };

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
    const paragraph = paragraphs[pIdx];
    const isNewParagraphAfterPrev = pIdx > 0;

    // Short paragraph that cleanly fits alongside previous accumulated paragraph(s)
    if (
      currentText &&
      paragraph.length <= targetMax &&
      currentText.length + 2 + paragraph.length <= targetMax
    ) {
      currentText = `${currentText}\n\n${paragraph}`;
      continue;
    }

    // Flush any accumulated content before starting a new paragraph that won't fit
    if (currentText) {
      flush();
    }

    if (paragraph.length <= targetMax) {
      currentText = paragraph;
      currentFollowsParagraph = isNewParagraphAfterPrev;
      // If it already satisfies the sweet spot (500-700), flush cleanly at paragraph edge
      if (currentText.length >= targetMin) {
        flush();
      }
      continue;
    }

    // Long paragraph: split by sentences and pack neatly into 500-700 char segments
    const rawSentences = splitParagraphIntoSentences(paragraph);
    const units = rawSentences.flatMap((s) =>
      splitOversizedSentence(s, targetMax)
    );

    let firstUnitOfParagraph = true;
    for (const unit of units) {
      if (!currentText) {
        currentText = unit;
        currentFollowsParagraph =
          isNewParagraphAfterPrev && firstUnitOfParagraph;
        firstUnitOfParagraph = false;
        continue;
      }

      const separator =
        /[\u3000-\u303F\u3040-\u30FF\u4E00-\u9FFF\uFF01-\uFF60]$/.test(
          currentText
        )
          ? ""
          : " ";
      const combined = `${currentText}${separator}${unit}`;

      if (combined.length <= targetMax) {
        currentText = combined;
      } else {
        flush();
        currentText = unit;
        currentFollowsParagraph = false;
      }
    }

    // Flush at end of a multi-chunk paragraph so the next paragraph begins cleanly
    if (currentText && currentText.length >= targetMin) {
      flush();
    }
  }

  flush();

  // Gently fold a very tiny dangling tail into the preceding chunk if total remains compact
  if (chunks.length >= 2) {
    const last = chunks[chunks.length - 1];
    const prev = chunks[chunks.length - 2];
    const joiner = last.followsParagraphBreak ? "\n\n" : " ";
    if (
      last.text.length < TINY_TAIL_THRESHOLD &&
      prev.text.length + joiner.length + last.text.length <= MERGE_TAIL_MAX
    ) {
      prev.text = `${prev.text}${joiner}${last.text}`;
      chunks.pop();
    }
  }

  return chunks.map((chunk, idx) => ({
    ...chunk,
    index: idx,
    followsParagraphBreak: idx === 0 ? false : chunk.followsParagraphBreak,
  }));
}

/**
 * Formats duration in natural Indonesian prose (minutes and seconds)
 * for display near the script input area.
 */
export function formatEstimatedDurationId(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return "0 detik";
  }
  const rounded = Math.round(totalSeconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;

  if (mins === 0) {
    return `± ${secs} detik`;
  }
  if (secs === 0) {
    return `± ${mins} menit`;
  }
  return `± ${mins} menit ${secs} detik`;
}
