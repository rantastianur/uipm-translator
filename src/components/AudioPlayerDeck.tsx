import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { UiCopy } from "../data/i18n";
import type {
  ChunkGenerationProgress,
  GeneratedAudioClip,
} from "../types/studio";
import {
  downloadAudioClip,
  formatFileSize,
  formatTimecode,
} from "../utils/audio";

interface AudioPlayerDeckProps {
  clip: GeneratedAudioClip | null;
  autoPlayToken: number;
  isGenerating: boolean;
  chunkProgress: ChunkGenerationProgress | null;
  errorMessage: string | null;
  onRetry: () => void;
  onCancel: () => void;
  copy: UiCopy;
}

export function AudioPlayerDeck({
  clip,
  autoPlayToken,
  isGenerating,
  chunkProgress,
  errorMessage,
  onRetry,
  onCancel,
  copy,
}: AudioPlayerDeckProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(clip?.durationSeconds ?? 0);

    const audio = audioRef.current;
    if (!audio || !clip) return;

    audio.pause();
    audio.currentTime = 0;
    audio.load();

    if (autoPlayToken > 0) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    }
  }, [clip, autoPlayToken]);

  const effectiveDuration =
    duration > 0 && Number.isFinite(duration)
      ? duration
      : clip?.durationSeconds ?? 0;

  const progressRatio =
    effectiveDuration > 0
      ? Math.min(1, Math.max(0, currentTime / effectiveDuration))
      : 0;

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !clip) return;
    if (audio.paused) {
      if (
        effectiveDuration > 0 &&
        audio.currentTime >= effectiveDuration - 0.05
      ) {
        audio.currentTime = 0;
      }
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [clip, effectiveDuration]);

  const handleRestart = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !clip) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    audio.play().catch(() => setIsPlaying(false));
  }, [clip]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !isMuted;
    audio.muted = next;
    setIsMuted(next);
  }, [isMuted]);

  const seekToClientX = useCallback(
    (clientX: number) => {
      const container = waveformRef.current;
      const audio = audioRef.current;
      if (!container || !audio || effectiveDuration <= 0) return;

      const rect = container.getBoundingClientRect();
      const ratio = Math.min(
        1,
        Math.max(0, (clientX - rect.left) / Math.max(1, rect.width))
      );
      const nextTime = ratio * effectiveDuration;
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [effectiveDuration]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!clip || effectiveDuration <= 0) return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekToClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    seekToClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || effectiveDuration <= 0) return;
    let delta = 0;
    if (e.key === "ArrowRight") delta = 2;
    else if (e.key === "ArrowLeft") delta = -2;
    else if (e.key === "Home") {
      e.preventDefault();
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    } else if (e.key === "End") {
      e.preventDefault();
      audio.currentTime = effectiveDuration;
      setCurrentTime(effectiveDuration);
      return;
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      togglePlay();
      return;
    }

    if (delta !== 0) {
      e.preventDefault();
      const next = Math.min(
        effectiveDuration,
        Math.max(0, audio.currentTime + delta)
      );
      audio.currentTime = next;
      setCurrentTime(next);
    }
  };

  return (
    <div className="border-t border-[#252A34] bg-[#0F1217] px-5 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
        <span className="text-sm font-semibold text-[#F1F3F5]">
          {copy.playerHeading}
        </span>
        {clip && !isGenerating && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9CA3AF]">
            <span>{copy.voices[clip.voicePresetId].shortTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{copy.paces[clip.pace].label}</span>
            <span aria-hidden="true">·</span>
            <span>{copy.styles[clip.style].label}</span>
            {clip.chunkCount > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {copy.partsMergedLabel(clip.chunkCount)}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              WAV {formatFileSize(clip.sizeBytes, copy.numberLocale)}
            </span>
          </div>
        )}
      </div>

      {isGenerating &&
        (() => {
          const isMultiChunk =
            chunkProgress !== null && chunkProgress.totalChunks > 1;
          const isMerging = chunkProgress?.phase === "merging";
          const ratio = isMultiChunk
            ? isMerging
              ? 1
              : Math.min(
                  0.98,
                  Math.max(
                    0.04,
                    (chunkProgress.currentChunk - 0.5) /
                      chunkProgress.totalChunks
                  )
                )
            : 0;
          const percent = isMultiChunk ? Math.round(ratio * 100) : 0;

          return (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <Loader2
                    className="mt-0.5 h-5 w-5 animate-spin text-[#E59A3C] shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F1F3F5]">
                      {isMultiChunk
                        ? isMerging
                          ? copy.mergingPartsTitle(chunkProgress.totalChunks)
                          : copy.synthesizingPartTitle(
                              chunkProgress.currentChunk,
                              chunkProgress.totalChunks
                            )
                        : copy.synthesizingSingleTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-[#9CA3AF]">
                      {isMultiChunk
                        ? isMerging
                          ? copy.mergingPartsDesc
                          : copy.synthesizingPartDesc(
                              chunkProgress.completedChars.toLocaleString(
                                copy.numberLocale
                              ),
                              chunkProgress.totalChars.toLocaleString(
                                copy.numberLocale
                              )
                            )
                        : copy.synthesizingSingleDesc}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#252A34] bg-[#141820] px-3 py-1.5 text-xs font-medium text-[#9CA3AF] whitespace-nowrap transition-colors hover:border-[#3A4252] hover:text-[#F1F3F5]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  {copy.cancelBtn}
                </button>
              </div>

              {isMultiChunk ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3 font-mono text-xs tabular-nums">
                    <span className="text-[#E59A3C]">
                      {isMerging
                        ? copy.partsTotalCounter(chunkProgress.totalChunks)
                        : copy.partCounter(
                            chunkProgress.currentChunk,
                            chunkProgress.totalChunks
                          )}
                    </span>
                    <span className="text-[#9CA3AF]">{percent}%</span>
                  </div>

                  {/* Compositor-only progress bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#222731]">
                    <div
                      className="h-full origin-left bg-[#E59A3C] transition-transform duration-300 ease-out"
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>

                  {/* Per-chunk step strip for up to 30 chunks */}
                  {chunkProgress.totalChunks <= 30 && (
                    <div
                      aria-hidden="true"
                      className="flex items-center gap-1 pt-0.5"
                    >
                      {Array.from(
                        { length: chunkProgress.totalChunks },
                        (_, idx) => {
                          const partNum = idx + 1;
                          const isDone =
                            isMerging || partNum < chunkProgress.currentChunk;
                          const isCurrent =
                            !isMerging &&
                            partNum === chunkProgress.currentChunk;
                          return (
                            <span
                              key={idx}
                              className={`h-1 flex-1 rounded-full transition-colors duration-150 ${
                                isDone
                                  ? "bg-[#E59A3C]"
                                  : isCurrent
                                  ? "bg-[#E59A3C]/55 animate-pulse"
                                  : "bg-[#252A34]"
                              }`}
                            />
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Quiet waveform skeleton matching final geometry */
                <div
                  aria-hidden="true"
                  className="flex h-12 items-center gap-[3px] overflow-hidden"
                >
                  {Array.from({ length: 56 }, (_, idx) => {
                    const h = 22 + ((Math.sin(idx * 0.55) + 1) / 2) * 58;
                    return (
                      <span
                        key={idx}
                        className="flex-1 rounded-full bg-[#252A34] animate-pulse"
                        style={{
                          height: `${Math.round(h)}%`,
                          animationDelay: `${(idx % 8) * 90}ms`,
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

      {!isGenerating && errorMessage && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-red-500/35 bg-red-950/25 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-red-200">
                {copy.errorTitle}
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-red-200/85">
                {errorMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg border border-red-400/40 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-100 whitespace-nowrap transition-colors hover:bg-red-500/25"
          >
            {copy.retryBtn}
          </button>
        </div>
      )}

      {!isGenerating && !errorMessage && !clip && (
        <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#252A34] bg-[#141820] text-[#6B7280]"
            >
              <Play className="ml-0.5 h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#D1D5DB]">
                {copy.emptyPlayerTitle}
              </p>
              <p className="text-xs text-[#6B7280]">{copy.emptyPlayerDesc}</p>
            </div>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#6B7280] whitespace-nowrap shrink-0">
            00:00 / 00:00
          </span>
        </div>
      )}

      {!isGenerating && clip && (
        <div className="flex flex-col gap-4">
          <audio
            ref={audioRef}
            src={clip.audioUrl}
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              setCurrentTime(effectiveDuration);
            }}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => {
              if (!isDraggingRef.current) {
                setCurrentTime(e.currentTarget.currentTime);
              }
            }}
          />

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Primary Play / Pause button */}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? copy.pauseAria : copy.playAria}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E59A3C] text-[#0B0D10] transition-colors hover:bg-[#F0AD56] active:scale-[0.97]"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
              ) : (
                <Play
                  className="ml-0.5 h-5 w-5 fill-current"
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Real decoded waveform scrub bar */}
            <div className="min-w-0 flex-1">
              <div
                ref={waveformRef}
                role="slider"
                tabIndex={0}
                aria-label={copy.progressAria}
                aria-valuemin={0}
                aria-valuemax={Math.round(effectiveDuration)}
                aria-valuenow={Math.round(currentTime)}
                aria-valuetext={copy.progressValueText(
                  formatTimecode(currentTime),
                  formatTimecode(effectiveDuration)
                )}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onKeyDown={handleSliderKeyDown}
                className="group relative flex h-12 cursor-pointer touch-none select-none items-center gap-[2.5px] py-1"
              >
                {clip.peaks.map((peak, index) => {
                  const barRatio = (index + 0.5) / clip.peaks.length;
                  const isPlayed = barRatio <= progressRatio;
                  return (
                    <span
                      key={index}
                      className={`flex-1 rounded-full transition-colors duration-75 ${
                        isPlayed
                          ? "bg-[#E59A3C]"
                          : "bg-[#2C3340] group-hover:bg-[#3A4354]"
                      }`}
                      style={{
                        height: `${Math.max(12, Math.round(peak * 100))}%`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Clean progress bar track + tabular timecode */}
              <div className="mt-1 flex items-center justify-between gap-4 font-mono text-xs tabular-nums">
                <span className="text-[#F1F3F5]">
                  {formatTimecode(currentTime)}
                </span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#222731]">
                  <div
                    className="h-full origin-left bg-[#E59A3C]"
                    style={{
                      transform: `scaleX(${progressRatio})`,
                    }}
                  />
                </div>
                <span className="text-[#9CA3AF]">
                  {formatTimecode(effectiveDuration)}
                </span>
              </div>
            </div>
          </div>

          {/* Action row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#252A34] bg-[#141820] px-3 py-2 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4252] hover:text-[#F1F3F5]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.replayBtn}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? copy.unmuteAria : copy.muteAria}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#252A34] bg-[#141820] px-3 py-2 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4252] hover:text-[#F1F3F5]"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.mutedLabel}
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.soundOnLabel}
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => downloadAudioClip(clip)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E59A3C]/50 bg-[#E59A3C]/12 px-4 py-2 text-xs font-semibold text-[#F6C47E] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E59A3C]/22 hover:text-[#FDE6C4]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {copy.downloadWavBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
