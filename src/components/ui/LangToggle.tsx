"use client";

import { useLanguage } from "@/lib/i18n/LanguageProvider";

export function LangToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();
  const btnSize = compact
    ? "min-h-9 min-w-9 px-2.5 text-[11px]"
    : "min-h-10 min-w-11 px-3 text-xs";

  return (
    <div
      role="group"
      aria-label="Language toggle"
      className="inline-flex items-center rounded-2xl p-1 neu-inset-sm"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`${btnSize} rounded-xl font-bold tracking-wide transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
          lang === "en"
            ? "bg-[#6C63FF] text-white shadow-[3px_3px_6px_rgb(163_177_198_/_0.6),-2px_-2px_5px_rgb(255_255_255_/_0.5)]"
            : "text-[#6B7280] hover:text-[#3D4852]"
        }`}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bm")}
        className={`${btnSize} rounded-xl font-bold tracking-wide transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
          lang === "bm"
            ? "bg-[#6C63FF] text-white shadow-[3px_3px_6px_rgb(163_177_198_/_0.6),-2px_-2px_5px_rgb(255_255_255_/_0.5)]"
            : "text-[#6B7280] hover:text-[#3D4852]"
        }`}
        aria-pressed={lang === "bm"}
      >
        BM
      </button>
    </div>
  );
}
