"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Flame,
  Gem,
  Gift,
  Play,
  QrCode,
  Star,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { findNodeByCode } from "@/lib/syllabus/catalog";
import { getLocalDateKey } from "@/lib/drill-queue/scoring";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function ChildHubContent() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const { state, cloudUser, cloudLoading, setActiveChild, startFreshPracticeDrill, redeemReward } =
    useDemoStore();
  const searchParams = useSearchParams();
  const [redeemNotice, setRedeemNotice] = useState<string | null>(null);
  const supabaseReady = isSupabaseConfigured();

  useEffect(() => {
    if (supabaseReady && !cloudLoading && !cloudUser) {
      router.replace("/login");
    }
  }, [supabaseReady, cloudLoading, cloudUser, router]);

  useEffect(() => {
    const requested = searchParams.get("child");
    if (requested && state.children.some((c) => c.id === requested)) {
      setActiveChild(requested);
    }
  }, [searchParams, state.children, setActiveChild]);

  if (supabaseReady && !cloudUser) {
    return null;
  }

  const child =
    state.children.find((c) => c.id === state.activeChildId) ??
    state.children[0];

  if (!child) {
    return (
      <NeuCard padding="lg" className="mx-auto max-w-xl text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#3D4852]">
          {t.child.noProfileTitle}
        </h1>
        <p className="text-sm text-[#6B7280]">{t.child.noProfileBody}</p>
        <Link href="/login">
          <NeuButton variant="primary">{t.auth.signIn}</NeuButton>
        </Link>
      </NeuCard>
    );
  }

  const today = getLocalDateKey();
  const todayDrill = [...state.drills]
    .reverse()
    .find((d) => d.childId === child.id && d.drillDate === today);

  const answeredCount = todayDrill
    ? todayDrill.items.filter((i) => i.childAnswer !== null).length
    : 0;
  const isCompletedToday = todayDrill?.status === "completed";
  const isInProgress = todayDrill?.status === "in_progress";

  const activeRewards = state.rewards.filter((r) => r.isActive);
  const childRequests = state.redemptions
    .filter((r) => r.childId === child.id)
    .slice(0, 5);

  const findRewardTitle = (id: string) =>
    state.rewards.find((r) => r.id === id)?.title[lang] ?? "Reward";

  const handleRedeem = (rewardId: string) => {
    const res = redeemReward(child.id, rewardId);
    if (res.ok) {
      setRedeemNotice(t.child.redeemSuccess);
      window.setTimeout(() => setRedeemNotice(null), 3500);
    }
  };

  const yearBadge =
    child.schoolYear === 1 ? t.landing.std1Label : t.landing.std5Label;

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Greeting & Child Switcher */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full px-3.5 py-1.5 text-xs font-bold text-[#6C63FF] neu-inset-sm">
              {yearBadge}
            </span>
            <span
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold neu-inset-sm ${
                child.linkedToParent ? "text-[#38B2AC]" : "text-[#6B7280]"
              }`}
            >
              {child.linkedToParent
                ? t.child.linkedBadge
                : t.child.notLinkedBadge}
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#3D4852] md:text-5xl">
            {t.child.welcome}, {child.displayName}!
          </h1>
        </div>

        {state.children.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl p-1.5 neu-inset-sm">
            {state.children.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveChild(item.id);
                  setRedeemNotice(null);
                }}
                className={`min-h-11 rounded-xl px-4 text-sm font-semibold transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                  item.id === child.id
                    ? "bg-[#6C63FF] text-white shadow-[3px_3px_6px_rgb(163_177_198_/_0.6),-2px_-2px_5px_rgb(255_255_255_/_0.5)]"
                    : "text-[#6B7280] hover:text-[#3D4852]"
                }`}
              >
                {item.displayName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* HUD Stats Row — stays 3-across on phones so Daily Drill is above the fold */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <NeuCard padding="none" className="flex flex-col items-center gap-2 p-3.5 text-center sm:flex-row sm:p-5 sm:text-left sm:gap-4">
          <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
            <Flame className="h-5 w-5 text-[#6C63FF] sm:h-7 sm:w-7" />
          </NeuIconWell>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
              {t.child.streak}
            </p>
            <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
              {child.currentStreak}
              <span className="hidden sm:inline"> {t.child.days}</span>
            </p>
          </div>
        </NeuCard>

        <NeuCard padding="none" className="flex flex-col items-center gap-2 p-3.5 text-center sm:flex-row sm:p-5 sm:text-left sm:gap-4">
          <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
            <Gem className="h-5 w-5 text-[#38B2AC] sm:h-7 sm:w-7" />
          </NeuIconWell>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
              {t.child.gems}
            </p>
            <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
              {child.gemsBalance}
            </p>
          </div>
        </NeuCard>

        <NeuCard padding="none" className="flex flex-col items-center gap-2 p-3.5 text-center sm:flex-row sm:p-5 sm:text-left sm:gap-4">
          <NeuIconWell size="sm" className="sm:h-14 sm:w-14">
            <Star className="h-5 w-5 text-[#6C63FF] sm:h-7 sm:w-7" />
          </NeuIconWell>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280] sm:text-xs">
              {t.child.stars}
            </p>
            <p className="font-display text-lg font-extrabold text-[#3D4852] sm:text-2xl">
              {child.starsTotal}
            </p>
          </div>
        </NeuCard>
      </div>

      {/* Hero Daily Drill Card */}
      <NeuCard padding="lg" className="space-y-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3">
            {isCompletedToday && (
              <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-[#38B2AC] neu-inset-sm">
                <CheckCircle2 className="h-4 w-4" />
                {t.drill.completedToday} · {todayDrill.score}/{todayDrill.totalQs}
              </span>
            )}
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#3D4852] md:text-4xl">
              {t.child.dailyDrillTitle}
            </h2>
            <p className="max-w-2xl text-sm text-[#6B7280] md:text-base">
              {t.child.dailyDrillSubtitle}
            </p>
          </div>

          <div className="w-full shrink-0 md:w-auto">
            {isCompletedToday ? (
              <Link href={`/child/drill?child=${child.id}`} className="block w-full md:w-auto">
                <NeuButton
                  variant="teal"
                  size="lg"
                  className="w-full md:w-auto"
                  onClick={() => startFreshPracticeDrill(child.id)}
                >
                  <RefreshCw className="h-5 w-5" />
                  {t.drill.practiceAgain}
                </NeuButton>
              </Link>
            ) : (
              <Link href={`/child/drill?child=${child.id}`} className="block w-full md:w-auto">
                <NeuButton variant="primary" size="lg" className="w-full md:w-auto">
                  <Play className="h-5 w-5" />
                  {isInProgress
                    ? `${t.drill.continueToday} (${answeredCount}/${todayDrill.totalQs})`
                    : t.drill.startToday}
                </NeuButton>
              </Link>
            )}
          </div>
        </div>

        {/* Active Topics Preview */}
        <div className="rounded-[24px] p-5 neu-inset space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
            {t.child.activeTopicsLabel}
          </p>
          {child.activeNodes.length === 0 ? (
            <p className="text-sm text-[#6B7280]">{t.child.noActiveTopics}</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {child.activeNodes.map((code) => {
                const node = findNodeByCode(code);
                return (
                  <span
                    key={code}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-[#3D4852] neu-extruded-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#38B2AC]" />
                    {node ? node.title[lang] : code}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </NeuCard>

      {/* Interactive Reward Shop & Link Parent */}
      <div className="grid gap-8 lg:grid-cols-12">
        <NeuCard className="lg:col-span-8 space-y-5">
          <div className="flex items-center gap-4">
            <NeuIconWell>
              <Gift className="h-7 w-7 text-[#38B2AC]" />
            </NeuIconWell>
            <div>
              <h3 className="font-display text-xl font-bold text-[#3D4852]">
                {t.child.rewardsTitle}
              </h3>
              <p className="text-sm text-[#6B7280]">{t.child.rewardsSubtitle}</p>
            </div>
          </div>

          {redeemNotice && (
            <div className="rounded-2xl px-4 py-3 text-sm font-bold text-[#38B2AC] neu-inset-sm">
              {redeemNotice}
            </div>
          )}

          {activeRewards.length === 0 ? (
            <p className="rounded-2xl p-4 text-sm text-[#6B7280] neu-inset">
              {t.child.noRewardsYet}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {activeRewards.map((reward) => {
                const canAfford = child.gemsBalance >= reward.gemCost;
                return (
                  <div
                    key={reward.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl p-4 neu-inset"
                  >
                    <div className="space-y-2">
                      <p className="font-display text-sm font-bold text-[#3D4852]">
                        {reward.title[lang]}
                      </p>
                      <span className="inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[#38B2AC] neu-extruded-sm">
                        <Gem className="h-3.5 w-3.5" />
                        {reward.gemCost} {t.child.gemUnit}
                      </span>
                    </div>

                    <NeuButton
                      variant={canAfford ? "teal" : "secondary"}
                      size="sm"
                      disabled={!canAfford}
                      onClick={() => handleRedeem(reward.id)}
                      className="w-full"
                    >
                      {canAfford ? t.child.redeemBtn : t.child.notEnoughGems}
                    </NeuButton>
                  </div>
                );
              })}
            </div>
          )}

          {childRequests.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                {t.child.yourRequests}
              </p>
              <div className="space-y-2">
                {childRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs neu-inset-sm"
                  >
                    <span className="font-semibold text-[#3D4852]">
                      {findRewardTitle(req.rewardId)} ({req.gemCostSnapshot}{" "}
                      {t.child.gemUnit})
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold neu-extruded-sm ${
                        req.status === "approved"
                          ? "text-[#38B2AC]"
                          : req.status === "pending"
                          ? "text-[#6C63FF]"
                          : "text-[#6B7280]"
                      }`}
                    >
                      {req.status === "approved"
                        ? t.child.statusApproved
                        : req.status === "pending"
                        ? t.child.statusPending
                        : t.child.statusRejected}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </NeuCard>

        <NeuCard className="lg:col-span-4 flex flex-col justify-between gap-6">
          <div className="flex items-start gap-4">
            <NeuIconWell>
              <QrCode className="h-7 w-7 text-[#6C63FF]" />
            </NeuIconWell>
            <div className="space-y-1.5">
              <h3 className="font-display text-xl font-bold text-[#3D4852]">
                {t.child.linkParentTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#6B7280]">
                {t.child.linkParentDesc}
              </p>
            </div>
          </div>
          <Link href="/child/link">
            <NeuButton variant="secondary" className="w-full">
              <QrCode className="h-5 w-5 text-[#6C63FF]" />
              {t.child.openLinkScreen}
            </NeuButton>
          </Link>
        </NeuCard>
      </div>
    </div>
  );
}

export default function ChildPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#6B7280]">Loading...</div>}>
      <ChildHubContent />
    </Suspense>
  );
}
