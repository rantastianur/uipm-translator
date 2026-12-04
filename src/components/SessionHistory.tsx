import { ArrowUpRight, Download, Play, Trash2 } from "lucide-react";
import type { UiCopy } from "../data/i18n";
import type { GeneratedAudioClip } from "../types/studio";
import {
  downloadAudioClip,
  formatClockTime,
  formatFileSize,
  formatTimecode,
} from "../utils/audio";

interface SessionHistoryProps {
  clips: GeneratedAudioClip[];
  activeClipId: string | null;
  onPlayClip: (clip: GeneratedAudioClip) => void;
  onLoadToEditor: (clip: GeneratedAudioClip) => void;
  onDeleteClip: (id: string) => void;
  onClearAll: () => void;
  copy: UiCopy;
}

export function SessionHistory({
  clips,
  activeClipId,
  onPlayClip,
  onLoadToEditor,
  onDeleteClip,
  onClearAll,
  copy,
}: SessionHistoryProps) {
  return (
    <section
      id="riwayat"
      className="scroll-mt-24 border-t border-[#252A34] pt-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F1F3F5]">
            {copy.historyTitle}
          </h2>
          <p className="mt-1 text-sm text-[#9CA3AF]">{copy.historySubtitle}</p>
        </div>
        {clips.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#252A34] px-3.5 py-2 text-xs font-medium text-[#9CA3AF] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4252] hover:text-[#F1F3F5]"
          >
            {copy.clearHistoryBtn}
          </button>
        )}
      </div>

      {clips.length === 0 ? (
        <div className="rounded-xl border border-[#252A34] bg-[#12151A] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#D1D5DB]">
            {copy.historyEmptyTitle}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">{copy.historyEmptyDesc}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#252A34] bg-[#12151A]">
          <ul className="divide-y divide-[#252A34]">
            {clips.map((clip) => {
              const isActive = clip.id === activeClipId;
              return (
                <li
                  key={clip.id}
                  className={`flex flex-col gap-4 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                    isActive ? "bg-[#171C24]" : "hover:bg-[#151920]"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onPlayClip(clip)}
                      aria-label={copy.historyReplayAria(clip.text.slice(0, 40))}
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isActive
                          ? "border-[#E59A3C] bg-[#E59A3C] text-[#0B0D10]"
                          : "border-[#2F3643] bg-[#161B23] text-[#F1F3F5] hover:border-[#E59A3C] hover:text-[#E59A3C]"
                      }`}
                    >
                      <Play
                        className="ml-0.5 h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                    </button>

                    <div className="min-w-0">
                      <p
                        dir="auto"
                        className="truncate text-sm font-medium text-[#F1F3F5]"
                      >
                        {clip.text}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9CA3AF]">
                        <span className={isActive ? "text-[#E59A3C]" : ""}>
                          {copy.voices[clip.voicePresetId].title}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{copy.paces[clip.pace].label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{copy.styles[clip.style].label}</span>
                        {clip.chunkCount > 1 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {copy.historyPartsLabel(clip.chunkCount)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatTimecode(clip.durationSeconds)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {formatFileSize(clip.sizeBytes, copy.numberLocale)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#6B7280]">
                          {formatClockTime(clip.createdAt, copy.numberLocale)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadToEditor(clip)}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#252A34] px-3 py-1.5 text-xs font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4252] hover:text-[#F1F3F5]"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      {copy.loadScriptBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadAudioClip(clip)}
                      aria-label={copy.downloadWavAria}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#252A34] px-3 py-1.5 text-xs font-medium text-[#F6C47E] whitespace-nowrap shrink-0 transition-colors hover:border-[#E59A3C]/50 hover:bg-[#E59A3C]/10"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      .WAV
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClip(clip.id)}
                      aria-label={copy.deleteHistoryAria}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-transparent text-[#6B7280] transition-colors hover:border-[#252A34] hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
