"use client";

import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Gem, Gift, Plus, Trash2, X } from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuInput } from "@/components/ui/NeuInput";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import type { ChildProfile, RewardItem, RewardRedemption } from "@/types";

export function ParentRewardsManager({
  childrenProfiles,
  rewards,
  redemptions,
  onCreateReward,
  onToggleActive,
  onDeleteReward,
  onResolve,
}: {
  childrenProfiles: ChildProfile[];
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
  onCreateReward: (input: {
    titleEn: string;
    titleBm?: string;
    gemCost: number;
  }) => void;
  onToggleActive: (rewardId: string) => void;
  onDeleteReward: (rewardId: string) => void;
  onResolve: (redemptionId: string, decision: "approved" | "rejected") => void;
}) {
  const { lang, t } = useLanguage();
  const [titleEn, setTitleEn] = useState("");
  const [titleBm, setTitleBm] = useState("");
  const [gemCost, setGemCost] = useState("60");

  const pending = redemptions.filter((r) => r.status === "pending");
  const history = redemptions.filter((r) => r.status !== "pending").slice(0, 10);

  const findChildName = (id: string) =>
    childrenProfiles.find((c) => c.id === id)?.displayName ?? "Child";
  const findRewardTitle = (id: string) =>
    rewards.find((r) => r.id === id)?.title[lang] ?? "Reward";

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const costNum = Number(gemCost);
    if (!titleEn.trim() || !Number.isFinite(costNum) || costNum <= 0) return;
    onCreateReward({ titleEn, titleBm, gemCost: costNum });
    setTitleEn("");
    setTitleBm("");
    setGemCost("60");
  };

  return (
    <div className="space-y-8">
      {/* Pending Approvals */}
      <NeuCard className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <NeuIconWell size="sm">
              <Gift className="h-5 w-5 text-[#6C63FF]" />
            </NeuIconWell>
            <h2 className="font-display text-xl font-bold text-[#3D4852]">
              {t.parent.pendingApprovals}
            </h2>
          </div>
          {pending.length > 0 && (
            <span className="rounded-full bg-[#6C63FF] px-3 py-1 text-xs font-bold text-white">
              {pending.length}
            </span>
          )}
        </div>

        {pending.length === 0 ? (
          <p className="rounded-2xl p-4 text-sm text-[#6B7280] neu-inset">
            {t.parent.noPendingApprovals}
          </p>
        ) : (
          <div className="space-y-3">
            {pending.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-2xl p-4 neu-inset sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="font-display text-base font-bold text-[#3D4852]">
                    {findChildName(req.childId)} — {findRewardTitle(req.rewardId)}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#38B2AC]">
                    <Gem className="h-3.5 w-3.5" />
                    {req.gemCostSnapshot} {t.child.gemUnit}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <NeuButton
                    variant="teal"
                    size="sm"
                    onClick={() => onResolve(req.id, "approved")}
                  >
                    <Check className="h-4 w-4" />
                    {t.parent.approveBtn}
                  </NeuButton>
                  <NeuButton
                    variant="secondary"
                    size="sm"
                    onClick={() => onResolve(req.id, "rejected")}
                  >
                    <X className="h-4 w-4" />
                    {t.parent.rejectRefundBtn}
                  </NeuButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </NeuCard>

      {/* Add Reward + List */}
      <div className="grid gap-8 lg:grid-cols-12">
        <NeuCard className="lg:col-span-5 space-y-5">
          <h3 className="font-display text-xl font-bold text-[#3D4852]">
            {t.parent.createRewardTitle}
          </h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                {t.parent.rewardTitleEn}
              </label>
              <NeuInput
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Bedtime story choice"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                {t.parent.rewardTitleBm}
              </label>
              <NeuInput
                value={titleBm}
                onChange={(e) => setTitleBm(e.target.value)}
                placeholder="cth. Pilih buku cerita"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                {t.parent.rewardCost}
              </label>
              <NeuInput
                type="number"
                min={1}
                step={5}
                inputMode="numeric"
                value={gemCost}
                onChange={(e) => setGemCost(e.target.value)}
                required
              />
            </div>

            <NeuButton type="submit" variant="primary" className="w-full">
              <Plus className="h-4 w-4" />
              {t.parent.addRewardBtn}
            </NeuButton>
          </form>
        </NeuCard>

        <NeuCard className="lg:col-span-7 space-y-5">
          <h3 className="font-display text-xl font-bold text-[#3D4852]">
            {t.parent.familyRewardsTitle}
          </h3>

          <div className="space-y-3">
            {rewards.map((reward) => (
              <div
                key={reward.id}
                className="flex flex-col justify-between gap-3 rounded-2xl p-4 neu-inset sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-bold text-[#3D4852]">
                      {reward.title[lang]}
                    </p>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold neu-extruded-sm ${
                        reward.isActive ? "text-[#38B2AC]" : "text-[#6B7280]"
                      }`}
                    >
                      {reward.isActive
                        ? t.parent.activeBadge
                        : t.parent.hiddenBadge}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6B7280]">
                    <Gem className="h-3.5 w-3.5 text-[#38B2AC]" />
                    {reward.gemCost} {t.child.gemUnit}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleActive(reward.id)}
                    aria-label="Toggle visibility"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#3D4852] neu-btn-secondary cursor-pointer"
                  >
                    {reward.isActive ? (
                      <Eye className="h-4 w-4 text-[#38B2AC]" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-[#6B7280]" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReward(reward.id)}
                    aria-label="Delete reward"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#6B7280] neu-btn-secondary cursor-pointer hover:text-[#3D4852]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
              {t.parent.redemptionHistory}
            </h4>
            {history.length === 0 ? (
              <p className="text-xs text-[#6B7280]">{t.parent.noHistoryYet}</p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-xs neu-inset-sm"
                  >
                    <span className="font-semibold text-[#3D4852]">
                      {findChildName(item.childId)} · {findRewardTitle(item.rewardId)} ({item.gemCostSnapshot})
                    </span>
                    <span
                      className={`font-bold ${
                        item.status === "approved"
                          ? "text-[#38B2AC]"
                          : "text-[#6B7280]"
                      }`}
                    >
                      {item.status === "approved"
                        ? t.child.statusApproved
                        : t.child.statusRejected}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </NeuCard>
      </div>
    </div>
  );
}
