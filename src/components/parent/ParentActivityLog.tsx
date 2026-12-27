"use client";

import { Activity, AlertTriangle, Gem } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { MathText } from "@/components/ui/MathText";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { getRecentWrongAttempts } from "@/lib/analytics/report-card";
import type {
  ActivityLogItem,
  ChildProfile,
  DailyDrillSession,
} from "@/types";

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function ParentActivityLog({
  child,
  drills,
  activityLog,
}: {
  child: ChildProfile;
  drills: DailyDrillSession[];
  activityLog: ActivityLogItem[];
}) {
  const { lang, t } = useLanguage();
  const childActivity = activityLog.filter((item) => item.childId === child.id);
  const childDrills = drills.filter((d) => d.childId === child.id);
  const missed = getRecentWrongAttempts(childDrills, 12);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Activity Feed */}
      <NeuCard className="lg:col-span-5 space-y-5">
        <div className="flex items-start gap-4">
          <NeuIconWell size="sm">
            <Activity className="h-5 w-5 text-[#6C63FF]" />
          </NeuIconWell>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-[#3D4852]">
              {t.parent.activityTitle}
            </h2>
            <p className="text-xs text-[#6B7280]">{t.parent.activitySubtitle}</p>
          </div>
        </div>

        {childActivity.length === 0 ? (
          <p className="rounded-2xl p-5 text-sm text-[#6B7280] neu-inset">
            {t.parent.noActivityYet}
          </p>
        ) : (
          <div className="space-y-3">
            {childActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl p-4 neu-inset"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-[#3D4852]">
                    {item.title[lang]}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {formatShortDate(item.createdAt)} · {t.drill.scoreLabel} {item.scoreLabel}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[#38B2AC] neu-extruded-sm">
                  <Gem className="h-3.5 w-3.5" />+{item.gemsEarned}
                </span>
              </div>
            ))}
          </div>
        )}
      </NeuCard>

      {/* Missed Questions Breakdown */}
      <NeuCard className="lg:col-span-7 space-y-5">
        <div className="flex items-center gap-3">
          <NeuIconWell size="sm">
            <AlertTriangle className="h-5 w-5 text-[#6C63FF]" />
          </NeuIconWell>
          <h2 className="font-display text-xl font-bold text-[#3D4852]">
            {t.parent.recentMistakesTitle}
          </h2>
        </div>

        {missed.length === 0 ? (
          <p className="rounded-2xl p-5 text-sm text-[#6B7280] neu-inset">
            {t.parent.recentMistakesEmpty}
          </p>
        ) : (
          <div className="space-y-3">
            {missed.map((entry) => (
              <div
                key={entry.attemptId}
                className="rounded-2xl p-4 neu-inset space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#6C63FF] neu-extruded-sm">
                      {entry.nodeCode}
                    </span>
                    <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#6B7280] neu-extruded-sm">
                      {t.tiers[entry.tier]}
                    </span>
                  </div>
                  <span className="text-xs text-[#6B7280]">
                    {formatShortDate(entry.answeredAt)}
                  </span>
                </div>

                <p className="text-sm font-semibold leading-relaxed text-[#3D4852]">
                  <MathText text={entry.prompt[lang]} />
                </p>

                <p className="text-xs font-medium leading-relaxed text-[#6B7280]">
                  {t.parent.childPicked}:{" "}
                  <strong className="text-[#3D4852]">
                    <MathText text={entry.childAnswer} />
                  </strong>{" "}
                  · {t.parent.rightAnswer}:{" "}
                  <strong className="text-[#38B2AC]">
                    <MathText text={entry.correctAnswer} />
                  </strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </NeuCard>
    </div>
  );
}
