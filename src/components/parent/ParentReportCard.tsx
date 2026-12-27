"use client";

import { AlertCircle, BarChart3 } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { buildChildReportCard } from "@/lib/analytics/report-card";
import type {
  ChildProfile,
  DailyDrillSession,
  MistakeQueueItem,
} from "@/types";

function formatPct(pct: number | null): string {
  return pct === null ? "—" : `${pct}%`;
}

export function ParentReportCard({
  child,
  drills,
  mistakeQueue,
}: {
  child: ChildProfile;
  drills: DailyDrillSession[];
  mistakeQueue: MistakeQueueItem[];
}) {
  const { lang, t } = useLanguage();
  const childDrills = drills.filter((d) => d.childId === child.id);
  const rows = buildChildReportCard(child.schoolYear, childDrills, mistakeQueue);

  return (
    <NeuCard className="space-y-6">
      <div className="flex items-start gap-4">
        <NeuIconWell>
          <BarChart3 className="h-6 w-6 text-[#38B2AC]" />
        </NeuIconWell>
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#3D4852]">
            {t.parent.reportTitle}
          </h2>
          <p className="text-sm text-[#6B7280]">{t.parent.reportSubtitle}</p>
        </div>
      </div>

      <div className="space-y-4">
        {rows.map((row) => {
          const tpColor =
            row.estimatedTp >= 5
              ? "bg-[#38B2AC] text-white"
              : row.estimatedTp >= 3
              ? "bg-[#6C63FF] text-white"
              : row.estimatedTp >= 1
              ? "neu-inset-sm text-[#3D4852]"
              : "neu-inset-sm text-[#6B7280]";

          return (
            <div
              key={row.unitCode}
              className="flex flex-col gap-4 rounded-[24px] p-5 neu-inset md:flex-row md:items-center md:justify-between"
            >
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-bold text-[#3D4852]">
                  {row.title[lang]}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B7280]">
                  <span>
                    {row.totalAttempts > 0
                      ? `${row.totalAttempts} ${t.parent.attemptsCount} (${row.overallPct}%)`
                      : t.parent.notAssessed}
                  </span>
                  {row.activeMistakes.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[#6C63FF] neu-extruded-sm">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {row.activeMistakes.length} {t.parent.mistakesPending}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-xl px-3 py-1.5 text-center neu-extruded-sm min-w-[68px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {t.tiers.LOTS}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#3D4852]">
                    {formatPct(row.lots.pct)}
                  </p>
                </div>

                <div className="rounded-xl px-3 py-1.5 text-center neu-extruded-sm min-w-[68px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {t.tiers.MOTS}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#3D4852]">
                    {formatPct(row.mots.pct)}
                  </p>
                </div>

                <div className="rounded-xl px-3 py-1.5 text-center neu-extruded-sm min-w-[68px]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                    {t.tiers.HOTS}
                  </p>
                  <p className="font-display text-sm font-extrabold text-[#3D4852]">
                    {formatPct(row.hots.pct)}
                  </p>
                </div>

                <div
                  className={`inline-flex h-12 min-w-[62px] items-center justify-center rounded-2xl px-3 font-display text-sm font-extrabold ${tpColor}`}
                  title={t.parent.colMastery}
                >
                  {row.estimatedTp > 0 ? `TP${row.estimatedTp}` : "—"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="rounded-2xl px-4 py-3 text-xs font-medium text-[#6B7280] neu-inset-sm">
        {t.parent.tpLegend}
      </p>
    </NeuCard>
  );
}
