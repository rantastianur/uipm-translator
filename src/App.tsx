import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Eraser, Loader2, Volume2 } from "lucide-react";
import { AudioPlayerDeck } from "./components/AudioPlayerDeck";
import { SessionHistory } from "./components/SessionHistory";
import { TopBar } from "./components/TopBar";
import { VoicePresetGrid } from "./components/VoicePresetGrid";
import {
  UI_COPY,
  formatEstimatedDuration,
  type UiLocale,
} from "./data/i18n";
import {
  MAX_SCRIPT_CHARS,
  PACE_OPTIONS,
  SAMPLE_SCRIPTS,
  STYLE_OPTIONS,
  VOICE_PRESETS,
  detectLanguageHint,
  estimateReadingSeconds,
  getVoicePreset,
} from "./data/presets";
import type {
  ChunkGenerationProgress,
  DeliveryStyle,
  GeneratedAudioClip,
  SampleScript,
  SpeakingPace,
  VoicePresetId,
} from "./types/studio";
import { extractWavPeaks, mergeWavBlobs } from "./utils/audio";
import { splitScriptIntoChunks } from "./utils/chunker";

export default function App() {
  const [locale, setLocale] = useState<UiLocale>("en");
  const copy = UI_COPY[locale];

  const [script, setScript] = useState<string>(SAMPLE_SCRIPTS[0].text);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(
    SAMPLE_SCRIPTS[0].id
  );
  const [voicePresetId, setVoicePresetId] =
    useState<VoicePresetId>("male-deep");
  const [pace, setPace] = useState<SpeakingPace>("normal");
  const [style, setStyle] = useState<DeliveryStyle>("natural");

  const [isGenerating, setIsGenerating] = useState(false);
  const [chunkProgress, setChunkProgress] =
    useState<ChunkGenerationProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<GeneratedAudioClip[]>([]);
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const [autoPlayToken, setAutoPlayToken] = useState(0);
  const [copied, setCopied] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const historyRef = useRef<GeneratedAudioClip[]>([]);
  historyRef.current = history;

  // Keep <html lang> and browser tab title synced with the selected UI locale
  useEffect(() => {
    document.documentElement.lang = copy.htmlLang;
    document.title = copy.pageTitle;
  }, [copy.htmlLang, copy.pageTitle]);

  // Revoke object URLs on unmount to keep memory clean
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      for (const item of historyRef.current) {
        URL.revokeObjectURL(item.audioUrl);
      }
    };
  }, []);

  const selectedVoice = useMemo(
    () => getVoicePreset(voicePresetId),
    [voicePresetId]
  );

  const selectedVoiceCopy = copy.voices[voicePresetId];

  const selectedPace = useMemo(
    () => PACE_OPTIONS.find((p) => p.id === pace) ?? PACE_OPTIONS[1],
    [pace]
  );

  const selectedPaceCopy = copy.paces[pace];
  const selectedStyleCopy = copy.styles[style];

  const activeClip = useMemo(
    () => history.find((item) => item.id === activeClipId) ?? null,
    [history, activeClipId]
  );

  const langHint = useMemo(() => detectLanguageHint(script), [script]);
  const langHintLabel = langHint.langKey
    ? copy.detectLangAuto(langHint.langKey)
    : copy.detectAuto;

  const charCount = script.length;
  const trimmedScript = script.trim();
  const isOverLimit = charCount > MAX_SCRIPT_CHARS;

  const wordCount = useMemo(() => {
    if (!trimmedScript) return 0;
    const cjk = (
      trimmedScript.match(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g) ?? []
    ).length;
    const rest = trimmedScript
      .replace(/[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/g, " ")
      .trim();
    const latinWords = rest ? rest.split(/\s+/).length : 0;
    return latinWords + cjk;
  }, [trimmedScript]);

  const estimatedDuration = useMemo(
    () => estimateReadingSeconds(script, pace),
    [script, pace]
  );

  const estimatedDurationLabel = useMemo(
    () => formatEstimatedDuration(estimatedDuration, locale),
    [estimatedDuration, locale]
  );

  const plannedChunks = useMemo(
    () => splitScriptIntoChunks(script, 500, 700),
    [script]
  );

  const handleCancelGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsGenerating(false);
    setChunkProgress(null);
  }, []);

  const handleLocaleChange = (nextLocale: UiLocale) => {
    setLocale(nextLocale);
    setErrorMessage(null);
  };

  const handleSelectSample = (sample: SampleScript) => {
    const sampleText =
      locale === "id" && sample.textId ? sample.textId : sample.text;
    setScript(sampleText);
    setActiveSampleId(sample.id);
    setErrorMessage(null);
    textareaRef.current?.focus();
  };

  const handleClearText = () => {
    setScript("");
    setActiveSampleId(null);
    setErrorMessage(null);
    textareaRef.current?.focus();
  };

  const handleCopyText = async () => {
    if (!trimmedScript) return;
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleGenerate = useCallback(async () => {
    const cleanText = script.trim();
    if (!cleanText) {
      setErrorMessage(copy.errEmptyText);
      textareaRef.current?.focus();
      return;
    }

    if (cleanText.length > MAX_SCRIPT_CHARS) {
      setErrorMessage(
        copy.errTextTooLong(MAX_SCRIPT_CHARS.toLocaleString(copy.numberLocale))
      );
      return;
    }

    const chunks = splitScriptIntoChunks(cleanText, 500, 700);
    if (chunks.length === 0) {
      setErrorMessage(copy.errEmptyText);
      return;
    }

    // Lock voice, pace, and style at start so every sequential chunk matches identically
    const lockedVoiceId = voicePresetId;
    const lockedVoice = selectedVoice;
    const lockedVoiceCopy = selectedVoiceCopy;
    const lockedPace = pace;
    const lockedPaceLabel = selectedPaceCopy.label;
    const lockedStyle = style;
    const lockedStyleLabel = selectedStyleCopy.label;
    const lockedLangHint = langHintLabel;
    const lockedCopy = copy;
    const totalChars = chunks.reduce((sum, c) => sum + c.text.length, 0);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGenerating(true);
    setErrorMessage(null);
    setChunkProgress({
      currentChunk: 1,
      totalChunks: chunks.length,
      phase: "synthesizing",
      completedChars: 0,
      totalChars,
    });

    const waitAbortable = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => {
          controller.signal.removeEventListener("abort", onAbort);
          resolve();
        }, ms);
        const onAbort = () => {
          window.clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        };
        if (controller.signal.aborted) {
          onAbort();
        } else {
          controller.signal.addEventListener("abort", onAbort, { once: true });
        }
      });

    const fetchChunkAudio = async (
      chunkText: string,
      chunkIndex: number,
      totalChunks: number,
      followsParagraphBreak: boolean
    ): Promise<{ blob: Blob; headerDuration: number; voiceName: string }> => {
      const maxAttempts = totalChunks > 1 ? 2 : 1;
      let lastError: Error | null = null;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            text: chunkText,
            voicePresetId: lockedVoiceId,
            pace: lockedPace,
            style: lockedStyle,
            chunkContext:
              totalChunks > 1
                ? {
                    index: chunkIndex + 1,
                    total: totalChunks,
                    followsParagraphBreak,
                  }
                : undefined,
          }),
        });

        if (!response.ok) {
          let serverError = lockedCopy.errGeneric;
          try {
            const data = (await response.json()) as {
              error?: string;
              code?: string;
            };
            if (data?.code && lockedCopy.errCodes[data.code]) {
              serverError = lockedCopy.errCodes[data.code];
            } else if (data?.error) {
              serverError = data.error;
            }
          } catch {
            // Non-JSON error response
          }

          const isRetryable =
            response.status === 429 ||
            response.status === 500 ||
            response.status === 502 ||
            response.status === 503 ||
            response.status === 504;

          lastError = new Error(serverError);
          if (isRetryable && attempt < maxAttempts) {
            await waitAbortable(response.status === 429 ? 2200 : 1200);
            continue;
          }
          throw lastError;
        }

        const wavBlob = await response.blob();
        if (wavBlob.size < 44) {
          lastError = new Error(lockedCopy.errIncompleteAudio);
          if (attempt < maxAttempts) {
            await waitAbortable(900);
            continue;
          }
          throw lastError;
        }

        const headerDuration = Number(
          response.headers.get("X-Audio-Duration") ?? "0"
        );
        const voiceName =
          response.headers.get("X-Voice-Name") ?? lockedVoice.voiceModelLabel;

        return { blob: wavBlob, headerDuration, voiceName };
      }

      throw lastError ?? new Error(lockedCopy.errGeneric);
    };

    try {
      const collectedParts: Array<{ blob: Blob; pauseBeforeMs: number }> = [];
      let completedChars = 0;
      let engineVoice = lockedVoice.voiceModelLabel;
      let fallbackDurationSum = 0;

      // Natural pause pacing scaled subtly by selected speaking pace
      const paragraphPauseMs =
        lockedPace === "slow" ? 480 : lockedPace === "fast" ? 280 : 380;
      const sentencePauseMs =
        lockedPace === "slow" ? 220 : lockedPace === "fast" ? 110 : 160;

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        setChunkProgress({
          currentChunk: i + 1,
          totalChunks: chunks.length,
          phase: "synthesizing",
          completedChars,
          totalChars,
        });

        try {
          const partResult = await fetchChunkAudio(
            chunk.text,
            i,
            chunks.length,
            chunk.followsParagraphBreak
          );

          if (i === 0) engineVoice = partResult.voiceName;
          if (
            Number.isFinite(partResult.headerDuration) &&
            partResult.headerDuration > 0
          ) {
            fallbackDurationSum += partResult.headerDuration;
          }

          collectedParts.push({
            blob: partResult.blob,
            pauseBeforeMs:
              i === 0
                ? 0
                : chunk.followsParagraphBreak
                ? paragraphPauseMs
                : sentencePauseMs,
          });
          completedChars += chunk.text.length;
        } catch (chunkErr) {
          if (
            chunkErr instanceof DOMException &&
            chunkErr.name === "AbortError"
          ) {
            throw chunkErr;
          }
          const detail =
            chunkErr instanceof Error
              ? chunkErr.message
              : lockedCopy.errConnection;
          throw new Error(
            chunks.length > 1
              ? lockedCopy.errChunkFailed(i + 1, chunks.length, detail)
              : detail
          );
        }
      }

      if (chunks.length > 1) {
        setChunkProgress({
          currentChunk: chunks.length,
          totalChunks: chunks.length,
          phase: "merging",
          completedChars: totalChars,
          totalChars,
        });
      }

      const merged = await mergeWavBlobs(collectedParts);
      const { peaks, durationSeconds: parsedDuration } = await extractWavPeaks(
        merged.blob,
        68
      );
      const finalDuration =
        merged.durationSeconds > 0
          ? merged.durationSeconds
          : parsedDuration > 0
          ? parsedDuration
          : fallbackDurationSum > 0
          ? fallbackDurationSum
          : estimatedDuration;

      const audioUrl = URL.createObjectURL(merged.blob);
      const newClip: GeneratedAudioClip = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        text: cleanText,
        languageHint: lockedLangHint,
        voicePresetId: lockedVoiceId,
        voiceTitle: lockedVoiceCopy.title,
        voiceShortTitle: lockedVoiceCopy.shortTitle,
        voiceEngineName: engineVoice,
        pace: lockedPace,
        paceLabel: lockedPaceLabel,
        style: lockedStyle,
        styleLabel: lockedStyleLabel,
        audioUrl,
        durationSeconds: finalDuration,
        sizeBytes: merged.blob.size,
        createdAt: Date.now(),
        peaks,
        chunkCount: chunks.length,
      };

      setHistory((prev) => {
        const next = [newClip, ...prev];
        // Retain up to 12 session clips to avoid unbounded memory usage
        const removed = next.slice(12);
        for (const old of removed) {
          URL.revokeObjectURL(old.audioUrl);
        }
        return next.slice(0, 12);
      });
      setActiveClipId(newClip.id);
      setAutoPlayToken((n) => n + 1);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const message =
        err instanceof Error ? err.message : lockedCopy.errConnection;
      setErrorMessage(message);
    } finally {
      if (abortControllerRef.current === controller) {
        setIsGenerating(false);
        setChunkProgress(null);
      }
    }
  }, [
    script,
    voicePresetId,
    pace,
    style,
    selectedVoice,
    selectedVoiceCopy,
    selectedPaceCopy.label,
    selectedStyleCopy.label,
    langHintLabel,
    estimatedDuration,
    copy,
  ]);

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (!isGenerating) {
        void handleGenerate();
      }
    }
  };

  const handleTopBarAction = () => {
    if (!trimmedScript) {
      document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
      textareaRef.current?.focus();
      return;
    }
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
    void handleGenerate();
  };

  const handlePlayHistoryClip = (clip: GeneratedAudioClip) => {
    setErrorMessage(null);
    setActiveClipId(clip.id);
    setAutoPlayToken((n) => n + 1);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleLoadHistoryToEditor = (clip: GeneratedAudioClip) => {
    setScript(clip.text);
    setActiveSampleId(null);
    setVoicePresetId(clip.voicePresetId);
    setPace(clip.pace);
    setStyle(clip.style);
    setErrorMessage(null);
    document.getElementById("studio")?.scrollIntoView({ behavior: "smooth" });
    textareaRef.current?.focus();
  };

  const handleDeleteHistoryClip = (id: string) => {
    setHistory((prev) => {
      const target = prev.find((c) => c.id === id);
      if (target) URL.revokeObjectURL(target.audioUrl);
      const remaining = prev.filter((c) => c.id !== id);
      if (activeClipId === id) {
        setActiveClipId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const handleClearHistory = () => {
    for (const item of history) {
      URL.revokeObjectURL(item.audioUrl);
    }
    setHistory([]);
    setActiveClipId(null);
  };

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F1F3F5] flex flex-col">
      <TopBar
        locale={locale}
        onLocaleChange={handleLocaleChange}
        copy={copy}
        onPrimaryAction={handleTopBarAction}
        isGenerating={isGenerating}
        progressLabel={
          chunkProgress && chunkProgress.totalChunks > 1
            ? chunkProgress.phase === "merging"
              ? copy.topBarMerging
              : copy.topBarPartProgress(
                  chunkProgress.currentChunk,
                  chunkProgress.totalChunks
                )
            : null
        }
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Clean Editorial Studio Heading */}
        <div id="studio" className="scroll-mt-24 pb-7">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#F1F3F5] sm:text-4xl">
                {copy.heroTitle}
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[#9CA3AF]">
                {copy.heroSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9CA3AF]">
              <span>{copy.heroMetaAutoDetect}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.heroMetaVerbatim}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{copy.heroMetaWav}</span>
            </div>
          </div>
        </div>

        {/* Primary 2-Column Studio Workspace */}
        <section
          aria-label={copy.workspaceAriaLabel}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch"
        >
          {/* Left Column: Script Input Deck + Integrated Waveform Player */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-[#252A34] bg-[#12151A] lg:col-span-7">
            {/* Script Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252A34] px-5 py-3.5 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm">
                <label
                  htmlFor="script-input"
                  className="font-semibold text-[#F1F3F5]"
                >
                  {copy.scriptLabel}
                </label>
                <span aria-hidden="true" className="text-[#4B5563]">
                  ·
                </span>
                <span className="text-xs text-[#E59A3C]">{langHintLabel}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyText}
                  disabled={!trimmedScript}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#9CA3AF] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1A1F28] hover:text-[#F1F3F5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[#E59A3C]"
                        aria-hidden="true"
                      />
                      {copy.copiedBtn}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.copyBtn}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClearText}
                  disabled={charCount === 0}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#9CA3AF] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1A1F28] hover:text-[#F1F3F5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.clearBtn}
                </button>
              </div>
            </div>

            {/* Sample Native Scripts Interactive Selector Bar */}
            <div
              id="contoh-naskah"
              className="scroll-mt-24 flex items-center gap-2 overflow-x-auto border-b border-[#252A34] bg-[#0F1217] px-5 py-2.5 sm:px-6"
            >
              <span className="text-xs font-medium text-[#6B7280] whitespace-nowrap shrink-0 pr-1">
                {copy.samplesPrefix}
              </span>
              <div className="flex items-center gap-1">
                {SAMPLE_SCRIPTS.map((sample) => {
                  const active = activeSampleId === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => handleSelectSample(sample)}
                      className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? "bg-[#232934] text-[#F1F3F5]"
                          : "text-[#9CA3AF] hover:bg-[#1A1F28] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {copy.sampleLabels[sample.id] ?? sample.languageLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Large Multilingual Textarea */}
            <div className="flex flex-1 flex-col px-5 pt-4 pb-3 sm:px-6">
              <textarea
                id="script-input"
                ref={textareaRef}
                value={script}
                dir={langHint.direction}
                onChange={(e) => {
                  setScript(e.target.value);
                  setActiveSampleId(null);
                  if (errorMessage) setErrorMessage(null);
                }}
                onKeyDown={handleTextareaKeyDown}
                placeholder={copy.scriptPlaceholder}
                rows={8}
                aria-describedby="script-metrics"
                className="min-h-[220px] w-full flex-1 resize-y bg-transparent text-[16px] leading-[1.7] text-[#F1F3F5] placeholder:text-[#525A68] focus:outline-none"
              />

              {/* Live Character Counter, Chunk Count & Estimated Speaking Duration */}
              <div
                id="script-metrics"
                className="mt-3 flex flex-col gap-1.5 border-t border-[#252A34]/70 pt-3 text-xs text-[#9CA3AF]"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono tabular-nums">
                    <span
                      className={
                        isOverLimit
                          ? "font-semibold text-red-400"
                          : "text-[#D1D5DB]"
                      }
                    >
                      {copy.charsCounter(
                        charCount.toLocaleString(copy.numberLocale),
                        MAX_SCRIPT_CHARS.toLocaleString(copy.numberLocale)
                      )}
                    </span>
                    <span aria-hidden="true" className="text-[#4B5563]">
                      ·
                    </span>
                    <span>
                      {copy.wordsCounter(
                        wordCount.toLocaleString(copy.numberLocale)
                      )}
                    </span>
                    {plannedChunks.length > 1 && (
                      <>
                        <span aria-hidden="true" className="text-[#4B5563]">
                          ·
                        </span>
                        <span className="text-[#D1D5DB]">
                          {copy.autoPartsLabel(plannedChunks.length)}
                        </span>
                      </>
                    )}
                  </div>

                  <span className="tabular-nums text-[#D1D5DB]">
                    {copy.estimatedDurationPrefix}{" "}
                    <strong className="font-mono font-medium text-[#E59A3C]">
                      {estimatedDurationLabel}
                    </strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                  <span>
                    {plannedChunks.length > 1
                      ? copy.longFormHint
                      : copy.shortFormHint}
                  </span>
                  <span className="hidden sm:inline whitespace-nowrap shrink-0">
                    {copy.shortcutHint}
                  </span>
                </div>
              </div>
            </div>

            {/* Integrated Audio Output & Waveform Player */}
            <AudioPlayerDeck
              clip={activeClip}
              autoPlayToken={autoPlayToken}
              isGenerating={isGenerating}
              chunkProgress={chunkProgress}
              errorMessage={errorMessage}
              onRetry={() => void handleGenerate()}
              onCancel={handleCancelGeneration}
              copy={copy}
            />
          </div>

          {/* Right Column: Delivery Controls & Generate CTA Console */}
          <aside className="flex flex-col rounded-xl border border-[#252A34] bg-[#12151A] lg:col-span-5">
            {/* Active Voice Quick Switcher */}
            <div className="border-b border-[#252A34] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[#F1F3F5]">
                  {copy.activeVoiceHeading}
                </h2>
                <a
                  href="#karakter-suara"
                  className="text-xs font-medium text-[#E59A3C] whitespace-nowrap shrink-0 hover:underline hover:underline-offset-4"
                >
                  {copy.viewVoiceDetails}
                </a>
              </div>

              <div className="mt-3.5 flex items-center gap-3.5">
                <img
                  src={selectedVoice.imageUrl}
                  alt={selectedVoiceCopy.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-12 w-16 shrink-0 rounded-md object-cover object-top bg-[#0E1116]"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-[15px] font-semibold text-[#F1F3F5]">
                    {selectedVoiceCopy.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#9CA3AF]">
                    {selectedVoiceCopy.registerLabel} ·{" "}
                    {selectedVoice.voiceModelLabel}
                  </p>
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label={copy.quickVoiceAriaLabel}
                className="mt-4 grid grid-cols-2 gap-1.5 rounded-lg bg-[#0B0D10] p-1"
              >
                {VOICE_PRESETS.map((preset) => {
                  const active = preset.id === voicePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setVoicePresetId(preset.id)}
                      className={`min-h-[36px] rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap truncate transition-colors ${
                        active
                          ? "bg-[#222731] text-[#F1F3F5]"
                          : "text-[#9CA3AF] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {copy.voices[preset.id].shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speaking Pace Selector */}
            <div className="border-b border-[#252A34] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#F1F3F5]">
                  {copy.paceHeading}
                </h2>
                <span className="font-mono text-xs tabular-nums text-[#E59A3C]">
                  {selectedPace.ratioLabel}
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label={copy.paceAriaLabel}
                className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-[#0B0D10] p-1"
              >
                {PACE_OPTIONS.map((option) => {
                  const active = option.id === pace;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPace(option.id)}
                      className={`min-h-[40px] rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                        active
                          ? "bg-[#E59A3C] font-semibold text-[#0B0D10]"
                          : "text-[#9CA3AF] hover:text-[#F1F3F5]"
                      }`}
                    >
                      {copy.paces[option.id].label}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[#9CA3AF]">
                {selectedPaceCopy.description}
              </p>
            </div>

            {/* Delivery / Emotion Style Selector */}
            <div className="border-b border-[#252A34] p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-[#F1F3F5]">
                {copy.styleHeading}
              </h2>
              <div
                role="radiogroup"
                aria-label={copy.styleAriaLabel}
                className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {STYLE_OPTIONS.map((option) => {
                  const active = option.id === style;
                  const localizedStyle = copy.styles[option.id];
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setStyle(option.id)}
                      className={`flex min-h-[72px] flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                        active
                          ? "border-[#E59A3C] bg-[#191E26]"
                          : "border-[#252A34] bg-[#0F1217] hover:border-[#3A4252]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[13px] font-semibold leading-snug ${
                            active ? "text-[#F6C47E]" : "text-[#F1F3F5]"
                          }`}
                        >
                          {localizedStyle.label}
                        </span>
                        {active && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[#E59A3C]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <span className="mt-1 text-xs leading-snug text-[#9CA3AF]">
                        {localizedStyle.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA & Verbatim Guarantee */}
            <div className="mt-auto flex flex-col gap-3.5 p-5 sm:p-6">
              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={isGenerating || !trimmedScript || isOverLimit}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#E59A3C] px-6 py-3 text-[15px] font-semibold text-[#0B0D10] whitespace-nowrap transition-colors hover:bg-[#F0AD56] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <Loader2
                      className="h-5 w-5 animate-spin shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">
                      {chunkProgress && chunkProgress.totalChunks > 1
                        ? chunkProgress.phase === "merging"
                          ? copy.mergingBtn
                          : copy.processingPartBtn(
                              chunkProgress.currentChunk,
                              chunkProgress.totalChunks
                            )
                        : copy.generatingBtn}
                    </span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>
                      {plannedChunks.length > 1
                        ? copy.generateBtnMulti(plannedChunks.length)
                        : copy.generateBtn}
                    </span>
                  </>
                )}
              </button>

              <p className="text-xs leading-relaxed text-[#6B7280]">
                {plannedChunks.length > 1
                  ? copy.multiPartNote(plannedChunks.length)
                  : copy.verbatimNote}
              </p>
            </div>
          </aside>
        </section>

        {/* 4 Distinct Adult Voice Presets (Visual Cards) */}
        <section id="karakter-suara" className="scroll-mt-24 pt-14">
          <div className="flex flex-col gap-2 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F1F3F5]">
                {copy.voicesSectionTitle}
              </h2>
              <p className="mt-1 text-sm text-[#9CA3AF]">
                {copy.voicesSectionSubtitle}
              </p>
            </div>
            <span className="text-xs text-[#9CA3AF] whitespace-nowrap shrink-0">
              {copy.selectedLabel}{" "}
              <strong className="font-medium text-[#E59A3C]">
                {selectedVoiceCopy.title}
              </strong>
            </span>
          </div>

          <VoicePresetGrid
            presets={VOICE_PRESETS}
            selectedId={voicePresetId}
            onSelect={(id) => {
              setVoicePresetId(id);
              setErrorMessage(null);
            }}
            copy={copy}
          />
        </section>

        {/* Session Audio History */}
        <div className="pt-14">
          <SessionHistory
            clips={history}
            activeClipId={activeClipId}
            onPlayClip={handlePlayHistoryClip}
            onLoadToEditor={handleLoadHistoryToEditor}
            onDeleteClip={handleDeleteHistoryClip}
            onClearAll={handleClearHistory}
            copy={copy}
          />
        </div>
      </main>

      <footer className="border-t border-[#252A34] bg-[#0B0D10]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-[#6B7280] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>{copy.footerCopyright}</span>
          <span>{copy.footerLanguages}</span>
        </div>
      </footer>
    </div>
  );
}
