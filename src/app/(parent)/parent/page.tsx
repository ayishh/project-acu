"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpenCheck,
  Check,
  Flame,
  Gem,
  Gift,
  GraduationCap,
  RotateCcw,
  UserPlus,
} from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { ParentReportCard } from "@/components/parent/ParentReportCard";
import { ParentActivityLog } from "@/components/parent/ParentActivityLog";
import { ParentRewardsManager } from "@/components/parent/ParentRewardsManager";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { getUnitsForYear } from "@/lib/syllabus/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type ParentTab = "topics" | "report" | "activity" | "rewards";

export default function ParentDashboardPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const {
    state,
    cloudUser,
    cloudLoading,
    toggleActiveNode,
    createReward,
    toggleRewardActive,
    deleteReward,
    resolveRedemption,
    resetDemo,
  } = useDemoStore();
  const supabaseReady = isSupabaseConfigured();

  const linkedChildren = state.children.filter((c) => c.linkedToParent);
  const [selectedId, setSelectedId] = useState<string>(
    linkedChildren[0]?.id ?? state.children[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<ParentTab>("topics");

  useEffect(() => {
    if (cloudUser?.role === "child") {
      router.replace("/child");
    } else if (supabaseReady && !cloudLoading && !cloudUser) {
      router.replace("/login");
    }
  }, [cloudUser, cloudLoading, supabaseReady, router]);

  if (cloudUser?.role === "child" || (supabaseReady && !cloudUser)) {
    return null;
  }

  const activeChild =
    linkedChildren.find((c) => c.id === selectedId) ?? linkedChildren[0];
  const units = activeChild ? getUnitsForYear(activeChild.schoolYear) : [];

  const pendingCount = state.redemptions.filter(
    (r) => r.status === "pending"
  ).length;

  const tabs: Array<{
    key: ParentTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      key: "topics",
      label: t.parent.tabTopics,
      icon: <BookOpenCheck className="h-4 w-4" />,
    },
    {
      key: "report",
      label: t.parent.tabReport,
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      key: "activity",
      label: t.parent.tabActivity,
      icon: <Activity className="h-4 w-4" />,
    },
    {
      key: "rewards",
      label: t.parent.tabRewards,
      icon: <Gift className="h-4 w-4" />,
      badge: pendingCount,
    },
  ];

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#3D4852] md:text-5xl">
            {t.parent.title}
          </h1>
          <p className="text-sm text-[#6B7280] md:text-base">
            {t.parent.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/parent/link">
            <NeuButton variant="primary">
              <UserPlus className="h-4 w-4" />
              {t.parent.linkAnother}
            </NeuButton>
          </Link>
          {!cloudUser && (
            <NeuButton variant="secondary" size="sm" onClick={resetDemo}>
              <RotateCcw className="h-4 w-4" />
              {t.resetDemo}
            </NeuButton>
          )}
        </div>
      </div>

      {/* Linked Children Selector */}
      <NeuCard padding="sm" className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
          {t.parent.linkedChildren}
        </p>
        {linkedChildren.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 neu-inset">
            <p className="text-sm text-[#6B7280]">{t.parent.noLinkedChildren}</p>
            <Link href="/parent/link">
              <NeuButton variant="primary" size="sm">
                <UserPlus className="h-4 w-4" />
                {t.parent.linkAnother}
              </NeuButton>
            </Link>
          </div>
        ) : (
        <div className="flex flex-wrap gap-3">
          {linkedChildren.map((child) => {
            const isSelected = activeChild?.id === child.id;
            return (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedId(child.id)}
                className={`min-h-12 inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
                  isSelected
                    ? "bg-[#6C63FF] text-white shadow-[5px_5px_10px_rgb(163_177_198_/_0.6),-4px_-4px_8px_rgb(255_255_255_/_0.5)]"
                    : "neu-btn-secondary text-[#3D4852]"
                }`}
              >
                <span>{child.displayName}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs ${
                    isSelected
                      ? "bg-[#E0E5EC]/20 text-white"
                      : "neu-inset-sm text-[#6B7280]"
                  }`}
                >
                  Y{child.schoolYear}
                </span>
              </button>
            );
          })}
        </div>
        )}
      </NeuCard>

      {activeChild && (
        <>
          {/* Overview Stats — 2×2 on phones, 4-across on tablets/desktop */}
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            <NeuCard padding="none" className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
                <Flame className="h-5 w-5 text-[#6C63FF] sm:h-6 sm:w-6" />
              </NeuIconWell>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
                  {t.parent.statsStreak}
                </p>
                <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
                  {activeChild.currentStreak} {t.child.days}
                </p>
              </div>
            </NeuCard>

            <NeuCard padding="none" className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
                <Gem className="h-5 w-5 text-[#38B2AC] sm:h-6 sm:w-6" />
              </NeuIconWell>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
                  {t.parent.statsGems}
                </p>
                <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
                  {activeChild.gemsBalance}
                </p>
              </div>
            </NeuCard>

            <NeuCard padding="none" className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
                <BookOpenCheck className="h-5 w-5 text-[#6C63FF] sm:h-6 sm:w-6" />
              </NeuIconWell>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
                  {t.parent.statsTopics}
                </p>
                <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
                  {activeChild.activeNodes.length}
                </p>
              </div>
            </NeuCard>

            <NeuCard padding="none" className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
              <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
                <GraduationCap className="h-5 w-5 text-[#38B2AC] sm:h-6 sm:w-6" />
              </NeuIconWell>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
                  {t.parent.statsYear}
                </p>
                <p className="font-display text-sm font-extrabold text-[#3D4852] sm:text-lg leading-tight">
                  {activeChild.schoolYear === 1
                    ? t.landing.std1Label
                    : t.landing.std5Label}
                </p>
              </div>
            </NeuCard>
          </div>

          {/* 4-Tab Bar — clean 2×2 grid on phones */}
          <div className="grid grid-cols-2 gap-2.5 rounded-[24px] p-2 neu-inset sm:flex sm:flex-wrap sm:gap-3">
            {tabs.map((tab) => {
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`min-h-12 inline-flex items-center justify-center sm:justify-start gap-2 rounded-2xl px-3 sm:px-5 text-xs sm:text-sm font-bold transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                    selected
                      ? "neu-extruded-sm text-[#6C63FF]"
                      : "text-[#6B7280] hover:text-[#3D4852]"
                  }`}
                  aria-pressed={selected}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {Boolean(tab.badge && tab.badge > 0) && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6C63FF] px-1.5 text-[11px] font-bold text-white">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {activeTab === "topics" && (
            <NeuCard className="space-y-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-bold text-[#3D4852]">
                    {t.parent.topicSelectorTitle}
                  </h2>
                  <p className="text-sm text-[#6B7280]">
                    {t.parent.topicSelectorSubtitle}
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#38B2AC] neu-inset-sm">
                  <Check className="h-3.5 w-3.5" />
                  {activeChild.activeNodes.length} {t.parent.selectedCount}
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {units.map((unit) => (
                  <div
                    key={unit.code}
                    className="rounded-[24px] p-5 neu-inset space-y-4"
                  >
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-bold text-[#3D4852]">
                        {unit.title[lang]}
                      </h3>
                      <p className="text-xs text-[#6B7280]">
                        {unit.limits[lang]}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {unit.nodes.map((node) => {
                        const checked = activeChild.activeNodes.includes(
                          node.code
                        );
                        return (
                          <button
                            key={node.code}
                            type="button"
                            onClick={() =>
                              toggleActiveNode(activeChild.id, node.code)
                            }
                            className={`min-h-12 flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left text-sm font-medium transition-all duration-300 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                              checked
                                ? "neu-extruded-sm text-[#3D4852]"
                                : "text-[#6B7280] hover:text-[#3D4852] hover:neu-extruded-sm"
                            }`}
                            aria-pressed={checked}
                          >
                            <span>{node.title[lang]}</span>
                            <span
                              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-all duration-300 ${
                                checked
                                  ? "bg-[#38B2AC] text-white"
                                  : "neu-inset-sm"
                              }`}
                            >
                              {checked && (
                                <Check className="h-4 w-4 stroke-[3]" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </NeuCard>
          )}

          {activeTab === "report" && (
            <ParentReportCard
              child={activeChild}
              drills={state.drills}
              mistakeQueue={state.mistakeQueue[activeChild.id] ?? []}
            />
          )}

          {activeTab === "activity" && (
            <ParentActivityLog
              child={activeChild}
              drills={state.drills}
              activityLog={state.activityLog}
            />
          )}

          {activeTab === "rewards" && (
            <ParentRewardsManager
              childrenProfiles={state.children}
              rewards={state.rewards}
              redemptions={state.redemptions}
              onCreateReward={createReward}
              onToggleActive={toggleRewardActive}
              onDeleteReward={deleteReward}
              onResolve={resolveRedemption}
            />
          )}
        </>
      )}
    </div>
  );
}
