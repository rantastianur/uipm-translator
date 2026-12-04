import { useState } from "react";
import { Check, Mic } from "lucide-react";
import type { UiCopy } from "../data/i18n";
import type { VoicePreset, VoicePresetId } from "../types/studio";

interface VoicePresetGridProps {
  presets: VoicePreset[];
  selectedId: VoicePresetId;
  onSelect: (id: VoicePresetId) => void;
  copy: UiCopy;
}

function VoiceCardImage({
  imageUrl,
  imageAlt,
  shortTitle,
}: {
  imageUrl: string;
  imageAlt: string;
  shortTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#1C212B] via-[#141820] to-[#0E1116] p-6 text-center">
        <Mic className="h-7 w-7 text-[#E59A3C]" aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-[#F1F3F5]">
          {shortTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={imageAlt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    />
  );
}

export function VoicePresetGrid({
  presets,
  selectedId,
  onSelect,
  copy,
}: VoicePresetGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label={copy.voiceGroupAriaLabel}
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 items-stretch"
    >
      {presets.map((preset) => {
        const isSelected = preset.id === selectedId;
        const localized = copy.voices[preset.id];

        return (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(preset.id)}
            className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#E59A3C] ${
              isSelected
                ? "border-[#E59A3C] bg-[#161A21]"
                : "border-[#252A34] bg-[#12151A] hover:border-[#3A4252] hover:bg-[#151920]"
            }`}
          >
            {/* Visual Studio Portrait */}
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E1116]">
              <VoiceCardImage
                imageUrl={preset.imageUrl}
                imageAlt={localized.imageAlt}
                shortTitle={localized.shortTitle}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12151A] via-[#12151A]/20 to-transparent"
              />
              {/* Bottom acoustic curve overlay inside scrim */}
              <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex items-end justify-between gap-3">
                <svg
                  viewBox="0 0 168 32"
                  fill="none"
                  aria-hidden="true"
                  className="h-5 w-28"
                >
                  <path
                    d={preset.waveformPath}
                    stroke={isSelected ? "#E59A3C" : "#9CA3AF"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="transition-colors duration-150"
                  />
                </svg>
                <span className="font-mono text-[11px] tabular-nums text-[#E5E7EB]/90">
                  {preset.frequencyRange}
                </span>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex flex-1 flex-col p-5">
              {/* Clean unboxed typographic metadata kicker */}
              <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                <span className="truncate">
                  {localized.registerLabel} · {preset.voiceModelLabel}
                </span>
                {isSelected && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#E59A3C] whitespace-nowrap shrink-0">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {copy.voiceActive}
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-[#F1F3F5]">
                {localized.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
                {localized.summary}
              </p>

              <div className="mt-auto pt-4">
                <div className="border-t border-[#252A34] pt-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#6B7280] truncate">
                    {localized.idealFor}
                  </span>
                  <span
                    className={`font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? "text-[#E59A3C]"
                        : "text-[#D1D5DB] group-hover:text-[#E59A3C]"
                    }`}
                  >
                    {isSelected ? copy.voiceSelected : copy.voiceSelect}
                  </span>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
