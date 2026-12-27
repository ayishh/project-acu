import type {
  ChildProfile,
  RewardItem,
  RewardRedemption,
} from "@/types";

export function requestRewardRedemption(
  child: ChildProfile,
  reward: RewardItem | undefined,
  nowIso: string = new Date().toISOString()
):
  | { ok: true; nextChild: ChildProfile; redemption: RewardRedemption }
  | { ok: false; reason: "not_found" | "inactive" | "insufficient_gems" } {
  if (!reward) {
    return { ok: false, reason: "not_found" };
  }
  if (!reward.isActive) {
    return { ok: false, reason: "inactive" };
  }
  if (child.gemsBalance < reward.gemCost) {
    return { ok: false, reason: "insufficient_gems" };
  }

  const nextChild: ChildProfile = {
    ...child,
    gemsBalance: child.gemsBalance - reward.gemCost,
  };

  const redemption: RewardRedemption = {
    id: `red-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e5).toString(36)}`,
    rewardId: reward.id,
    childId: child.id,
    gemCostSnapshot: reward.gemCost,
    status: "pending",
    createdAt: nowIso,
    resolvedAt: null,
  };

  return { ok: true, nextChild, redemption };
}

export function resolveRewardRedemption(
  redemption: RewardRedemption,
  child: ChildProfile,
  decision: "approved" | "rejected",
  nowIso: string = new Date().toISOString()
):
  | { ok: true; nextRedemption: RewardRedemption; nextChild: ChildProfile }
  | { ok: false; reason: "already_resolved" } {
  if (redemption.status !== "pending") {
    return { ok: false, reason: "already_resolved" };
  }

  const nextRedemption: RewardRedemption = {
    ...redemption,
    status: decision,
    resolvedAt: nowIso,
  };

  const nextChild: ChildProfile =
    decision === "rejected"
      ? {
          ...child,
          gemsBalance: child.gemsBalance + redemption.gemCostSnapshot,
        }
      : child;

  return { ok: true, nextRedemption, nextChild };
}
