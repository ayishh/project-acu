"use client";

import { Gem } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { GEMS_BY_TIER, RETRY_RECOVERY_GEMS } from "@/lib/drill-queue/scoring";
import type { DifficultyTier, DrillSlotType } from "@/types";

export function DrillProgressBar({
  currentIndex,
  total,
  slotType,
  tier,
  compact = false,
}: {
  currentIndex: number;
  total: number;
  slotType: DrillSlotType;
  tier: DifficultyTier;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const pct = Math.min(100, Math.round(((currentIndex + 1) / Math.max(1, total)) * 100));

  const slotLabel =
    slotType === "mistake"
      ? t.drill.slotMistake
      : slotType === "spiral"
      ? t.drill.slotSpiral
      : slotType === "retry"
      ? t.drill.slotRetry
      : t.drill.slotActive;

  const gemValue =
    slotType === "retry" ? RETRY_RECOVERY_GEMS : GEMS_BY_TIER[tier];

  if (compact) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display font-extrabold text-[#3D4852] shrink-0">
              {Math.min(currentIndex + 1, total)}/{total}
            </span>
            <span
              className={`truncate rounded-full px-2 py-0.5 text-[11px] font-bold neu-inset-sm ${
                slotType === "mistake"
                  ? "text-[#6C63FF]"
                  : slotType === "spiral" || slotType === "retry"
                  ? "text-[#38B2AC]"
                  : "text-[#6B7280]"
              }`}
            >
              {slotLabel}
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-[#3D4852] neu-inset-sm">
            <Gem className="h-3 w-3 text-[#38B2AC]" />
            {slotType === "retry" ? t.drill.retryRecoveryBadge : t.tiers[tier]} · +{gemValue}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full p-[1px] neu-inset-sm">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#38B2AC] transition-all duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-sm font-extrabold text-[#3D4852]">
            {t.drill.questionWord} {Math.min(currentIndex + 1, total)} {t.drill.ofWord} {total}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold neu-inset-sm ${
              slotType === "mistake"
                ? "text-[#6C63FF]"
                : slotType === "spiral" || slotType === "retry"
                ? "text-[#38B2AC]"
                : "text-[#6B7280]"
            }`}
          >
            {slotLabel}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#3D4852] neu-inset-sm">
          <Gem className="h-3.5 w-3.5 text-[#38B2AC]" />
          {slotType === "retry" ? t.drill.retryRecoveryBadge : t.tiers[tier]} · +{gemValue}
        </span>
      </div>

      <div className="h-3.5 w-full overflow-hidden rounded-full p-0.5 neu-inset-sm">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#6C63FF] to-[#38B2AC] transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
