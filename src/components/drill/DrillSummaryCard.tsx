"use client";

import Link from "next/link";
import { Flame, Gem, RefreshCw, Star, Trophy } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import type { ChildProfile, DailyDrillSession } from "@/types";

export function DrillSummaryCard({
  drill,
  child,
  onPracticeAgain,
}: {
  drill: DailyDrillSession;
  child: ChildProfile;
  onPracticeAgain: () => void;
}) {
  const { t } = useLanguage();

  return (
    <NeuCard padding="lg" className="mx-auto max-w-2xl space-y-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <NeuIconWell size="lg">
          <Trophy className="h-8 w-8 text-[#6C63FF]" />
        </NeuIconWell>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#3D4852] md:text-4xl">
          {t.drill.summaryTitle}
        </h1>

        <div className="flex items-center justify-center gap-3">
          {[1, 2, 3].map((starNum) => (
            <span
              key={starNum}
              className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 ${
                starNum <= drill.starsEarned
                  ? "bg-[#6C63FF] text-white shadow-[5px_5px_10px_rgb(163_177_198_/_0.6),-4px_-4px_8px_rgb(255_255_255_/_0.5)]"
                  : "neu-inset-sm text-[#A0AEC0]"
              }`}
            >
              <Star
                className={`h-6 w-6 ${
                  starNum <= drill.starsEarned ? "fill-white" : ""
                }`}
              />
            </span>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] p-5 neu-inset space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            {t.drill.scoreLabel}
          </p>
          <p className="font-display text-3xl font-extrabold text-[#3D4852]">
            {drill.score} / {drill.totalQs}
          </p>
        </div>

        <div className="rounded-[24px] p-5 neu-inset space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            {t.drill.gemsEarnedLabel}
          </p>
          <p className="inline-flex items-center gap-1.5 font-display text-3xl font-extrabold text-[#38B2AC]">
            <Gem className="h-6 w-6" />+{drill.gemsEarned}
          </p>
          <p className="text-[11px] font-medium text-[#6B7280]">
            {t.drill.bonusIncluded}
          </p>
        </div>

        <div className="rounded-[24px] p-5 neu-inset space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            {t.drill.streakLabel}
          </p>
          <p className="inline-flex items-center gap-1.5 font-display text-3xl font-extrabold text-[#6C63FF]">
            <Flame className="h-6 w-6" />
            {child.currentStreak}
          </p>
          <p className="text-[11px] font-medium text-[#6B7280]">
            {t.drill.longestStreakLabel}: {child.longestStreak} {t.child.days}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-4 pt-2">
        <Link href="/child">
          <NeuButton variant="primary" size="lg">
            {t.drill.backToHub}
          </NeuButton>
        </Link>
        <NeuButton variant="secondary" size="lg" onClick={onPracticeAgain}>
          <RefreshCw className="h-4 w-4" />
          {t.drill.practiceAgain}
        </NeuButton>
      </div>
    </NeuCard>
  );
}
