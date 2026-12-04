import { useEffect, useState } from "react";
import type { UiCopy, UiLocale } from "../data/i18n";

const UIPM_LOGO_PATH = "/assets/aistudio/Logo_UIPM_cb20fba8.jpg";

interface TopBarProps {
  locale: UiLocale;
  onLocaleChange: (locale: UiLocale) => void;
  copy: UiCopy;
  onPrimaryAction: () => void;
  isGenerating: boolean;
  progressLabel?: string | null;
  historyCount: number;
}

export function TopBar({
  locale,
  onLocaleChange,
  copy,
  onPrimaryAction,
  isGenerating,
  progressLabel,
  historyCount,
}: TopBarProps) {
  const [logoError, setLogoError] = useState(false);

  // Upgrade the static favicon link to a circularly masked PNG so white outer
  // corners stay completely hidden on dark browser tabs as well.
  useEffect(() => {
    const img = new Image();
    img.src = UIPM_LOGO_PATH;
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Slight inward crop matching header scale to remove white rim margin
        const inset = img.naturalWidth * 0.04;
        const cropW = img.naturalWidth - inset * 2;
        const cropH = img.naturalHeight - inset * 2;
        const offsetY = -img.naturalHeight * 0.008;
        ctx.drawImage(img, inset, inset + offsetY, cropW, cropH, 0, 0, size, size);

        const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (iconLink) {
          iconLink.type = "image/png";
          iconLink.href = canvas.toDataURL("image/png");
        }
      } catch {
        // Keep static favicon fallback defined in index.html
      }
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#252A34] bg-[#0B0D10]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 sm:gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark + wordmark */}
        <a
          href="#studio"
          className="group inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0"
        >
          <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0B0D10] ring-1 ring-[#E59A3C]/35 transition-transform duration-150 group-hover:scale-[1.03]">
            {logoError ? (
              <span className="font-display text-xs font-bold text-[#E59A3C]">
                UIPM
              </span>
            ) : (
              <img
                src={UIPM_LOGO_PATH}
                alt="UIPM emblem"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full rounded-full object-cover object-[50%_49%] scale-[1.09]"
              />
            )}
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#F1F3F5] whitespace-nowrap transition-colors group-hover:text-[#E59A3C]">
            UIPM Translator
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label={copy.navAriaLabel}
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]"
        >
          <a
            href="#studio"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#F1F3F5] hover:underline hover:underline-offset-4 decoration-[#E59A3C] transition-colors"
          >
            {copy.navStudio}
          </a>
          <a
            href="#karakter-suara"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#F1F3F5] hover:underline hover:underline-offset-4 decoration-[#E59A3C] transition-colors"
          >
            {copy.navVoices}
          </a>
          <a
            href="#contoh-naskah"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#F1F3F5] hover:underline hover:underline-offset-4 decoration-[#E59A3C] transition-colors"
          >
            {copy.navSamples}
          </a>
          <a
            href="#riwayat"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#F1F3F5] hover:underline hover:underline-offset-4 decoration-[#E59A3C] transition-colors"
          >
            {copy.navHistory(historyCount)}
          </a>
        </nav>

        {/* Zone 3: Sleek EN / ID switch + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label={copy.langToggleAriaLabel}
            className="inline-flex items-center rounded-lg border border-[#252A34] bg-[#12151A] p-0.5 text-xs font-medium shrink-0"
          >
            <button
              type="button"
              aria-pressed={locale === "en"}
              onClick={() => onLocaleChange("en")}
              className={`min-h-[32px] rounded-md px-2.5 py-1 whitespace-nowrap shrink-0 transition-colors ${
                locale === "en"
                  ? "bg-[#232934] font-semibold text-[#F1F3F5]"
                  : "text-[#6B7280] hover:text-[#D1D5DB]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={locale === "id"}
              onClick={() => onLocaleChange("id")}
              className={`min-h-[32px] rounded-md px-2.5 py-1 whitespace-nowrap shrink-0 transition-colors ${
                locale === "id"
                  ? "bg-[#232934] font-semibold text-[#F1F3F5]"
                  : "text-[#6B7280] hover:text-[#D1D5DB]"
              }`}
            >
              ID
            </button>
          </div>

          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={isGenerating}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#E59A3C] px-4 py-2 text-sm font-semibold text-[#0B0D10] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F0AD56] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating
              ? progressLabel || copy.topBarProcessing
              : copy.topBarGenerate}
          </button>
        </div>
      </div>
    </header>
  );
}
