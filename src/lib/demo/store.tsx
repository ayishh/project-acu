"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ActivityLogItem,
  ChildProfile,
  DailyDrillSession,
  DrillQuestionItem,
  LinkCodeRecord,
  MistakeQueueItem,
  RewardItem,
  RewardRedemption,
  SchoolYear,
  UserRole,
} from "@/types";
import {
  createLinkCodeRecord,
  validateLinkCode,
  type LinkValidationResult,
} from "@/lib/pairing/codes";
import {
  DAILY_COMPLETION_BONUS,
  GEMS_BY_TIER,
  RETRY_RECOVERY_GEMS,
  addDaysToDateKey,
  calculateStars,
  calculateStreakUpdate,
  getLocalDateKey,
} from "@/lib/drill-queue/scoring";
import { updateMistakeQueue } from "@/lib/drill-queue/spaced-repetition";
import { buildDailyDrill, buildRetryVariation } from "@/lib/drill-queue/builder";
import {
  requestRewardRedemption,
  resolveRewardRedemption,
} from "@/lib/rewards/logic";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "naddine_demo_v1";
const CLOUD_CACHE_KEY = "acu_cloud_cache_v1";

export interface CloudUser {
  id: string;
  role: UserRole;
  displayName: string;
}

interface DemoState {
  activeChildId: string;
  children: ChildProfile[];
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
  linkCodes: LinkCodeRecord[];
  drills: DailyDrillSession[];
  mistakeQueue: Record<string, MistakeQueueItem[]>;
  activityLog: ActivityLogItem[];
}

function buildSeededInitialState(): DemoState {
  const today = getLocalDateKey();
  const yesterday = addDaysToDateKey(today, -1);
  const yesterdayIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const seededDrill: DailyDrillSession = {
    id: "seed-drill-naddine-yest",
    childId: "child-naddine",
    drillDate: yesterday,
    status: "completed",
    score: 4,
    totalQs: 6,
    starsEarned: 2,
    gemsEarned: 55,
    bonusAwarded: true,
    completedAt: yesterdayIso,
    retryItems: [],
    items: [
      {
        attemptId: "seed-att-1",
        slotType: "active",
        question: {
          id: "seed-q-1",
          nodeCode: "Y5-1.2",
          tier: "LOTS",
          prompt: {
            en: "Which of the following is a prime number?",
            bm: "Antara berikut, manakah nombor perdana?",
          },
          inputType: "mcq",
          options: ["15", "21", "29", "35"],
          correctAnswer: "29",
          steps: {
            en: ["Only 29 has exactly two factors: 1 and 29."],
            bm: ["Hanya 29 mempunyai tepat dua faktor: 1 dan 29."],
          },
        },
        childAnswer: "29",
        isCorrect: true,
        gemsAwarded: 5,
        scratchpadUsed: false,
        answeredAt: yesterdayIso,
      },
      {
        attemptId: "seed-att-2",
        slotType: "active",
        question: {
          id: "seed-q-2",
          nodeCode: "Y5-1.7",
          tier: "MOTS",
          prompt: {
            en: "Solve: 40 + 6 × 5",
            bm: "Selesaikan: 40 + 6 × 5",
          },
          inputType: "mcq",
          options: ["70", "230", "51", "76"],
          correctAnswer: "70",
          steps: {
            en: ["Multiply first: 6 × 5 = 30.", "Then add: 40 + 30 = 70."],
            bm: ["Darab dahulu: 6 × 5 = 30.", "Kemudian tambah: 40 + 30 = 70."],
          },
        },
        childAnswer: "70",
        isCorrect: true,
        gemsAwarded: 10,
        scratchpadUsed: false,
        answeredAt: yesterdayIso,
      },
      {
        attemptId: "seed-att-3",
        slotType: "active",
        question: {
          id: "seed-q-3",
          nodeCode: "Y5-1.9",
          tier: "HOTS",
          prompt: {
            en: "A school orders 25 cartons of 40 markers. 120 stay in the office and the rest are shared among 8 classes. How many per class?",
            bm: "Sekolah menempah 25 karton 40 pen. 120 disimpan dan bakinya dibahagi 8 kelas. Berapa setiap kelas?",
          },
          inputType: "mcq",
          options: ["105", "110", "115", "125"],
          correctAnswer: "110",
          steps: {
            en: ["Total = 1,000.", "1,000 - 120 = 880.", "880 ÷ 8 = 110."],
            bm: ["Jumlah = 1,000.", "1,000 - 120 = 880.", "880 ÷ 8 = 110."],
          },
        },
        childAnswer: "110",
        isCorrect: true,
        gemsAwarded: 15,
        scratchpadUsed: true,
        answeredAt: yesterdayIso,
      },
      {
        attemptId: "seed-att-4",
        slotType: "active",
        question: {
          id: "seed-q-4",
          nodeCode: "Y5-2.1",
          tier: "LOTS",
          prompt: {
            en: "Calculate: 2/3 × 6",
            bm: "Kira: 2/3 × 6",
          },
          inputType: "mcq",
          options: ["2", "4", "6", "8"],
          correctAnswer: "4",
          steps: {
            en: ["(2 × 6) / 3 = 12/3 = 4."],
            bm: ["(2 × 6) / 3 = 12/3 = 4."],
          },
        },
        childAnswer: "4",
        isCorrect: true,
        gemsAwarded: 5,
        scratchpadUsed: false,
        answeredAt: yesterdayIso,
      },
      {
        attemptId: "seed-att-5",
        slotType: "active",
        question: {
          id: "seed-q-5",
          nodeCode: "Y5-2.1",
          tier: "MOTS",
          prompt: {
            en: "Calculate: 1 2/3 × 6",
            bm: "Kira: 1 2/3 × 6",
          },
          inputType: "mcq",
          options: ["6 2/3", "8", "10", "12"],
          correctAnswer: "10",
          steps: {
            en: ["Convert 1 2/3 to 5/3.", "(5/3) × 6 = 30/3 = 10."],
            bm: ["Tukar 1 2/3 kepada 5/3.", "(5/3) × 6 = 30/3 = 10."],
          },
        },
        childAnswer: "6 2/3",
        isCorrect: false,
        gemsAwarded: 0,
        scratchpadUsed: true,
        answeredAt: yesterdayIso,
      },
      {
        attemptId: "seed-att-6",
        slotType: "active",
        question: {
          id: "seed-q-6",
          nodeCode: "Y5-2.3",
          tier: "HOTS",
          prompt: {
            en: "Calculate 150% of 80.",
            bm: "Kira 150% daripada 80.",
          },
          inputType: "mcq",
          options: ["40", "100", "120", "130"],
          correctAnswer: "120",
          steps: {
            en: ["(150 / 100) × 80 = 120."],
            bm: ["(150 / 100) × 80 = 120."],
          },
        },
        childAnswer: "100",
        isCorrect: false,
        gemsAwarded: 0,
        scratchpadUsed: false,
        answeredAt: yesterdayIso,
      },
    ],
  };

  return {
    activeChildId: "child-naddine",
    children: [
      {
        id: "child-naddine",
        displayName: "Naddine",
        schoolYear: 5,
        linkedToParent: true,
        activeNodes: ["Y5-2.1", "Y5-2.2", "Y5-2.3"],
        completedNodes: ["Y5-1.1", "Y5-1.2", "Y5-1.6"],
        dailyTarget: 10,
        gemsBalance: 85,
        starsTotal: 14,
        currentStreak: 4,
        longestStreak: 7,
        lastDrillDate: yesterday,
      },
      {
        id: "child-adam",
        displayName: "Adam",
        schoolYear: 1,
        linkedToParent: true,
        activeNodes: ["Y1-1.1", "Y1-1.3", "Y1-2.1"],
        completedNodes: [],
        dailyTarget: 10,
        gemsBalance: 40,
        starsTotal: 6,
        currentStreak: 2,
        longestStreak: 3,
        lastDrillDate: null,
      },
      {
        id: "child-hana",
        displayName: "Hana",
        schoolYear: 1,
        linkedToParent: false,
        activeNodes: ["Y1-1.1", "Y1-2.1"],
        completedNodes: [],
        dailyTarget: 10,
        gemsBalance: 15,
        starsTotal: 3,
        currentStreak: 1,
        longestStreak: 1,
        lastDrillDate: null,
      },
    ],
    rewards: [
      {
        id: "reward-dinner",
        title: { en: "Pick Friday Dinner", bm: "Pilih Makan Malam Jumaat" },
        description: {
          en: "Choose the family menu for Friday night.",
          bm: "Pilih menu keluarga untuk malam Jumaat.",
        },
        gemCost: 50,
        isActive: true,
      },
      {
        id: "reward-park",
        title: { en: "Trip to the Park", bm: "Pergi ke Taman" },
        description: {
          en: "Weekend outdoor trip and ice cream.",
          bm: "Aktiviti hujung minggu di taman dan aiskrim.",
        },
        gemCost: 100,
        isActive: true,
      },
      {
        id: "reward-game",
        title: { en: "30 mins Extra Game Time", bm: "30 minit Masa Permainan Ekstra" },
        description: {
          en: "Added to weekend screen time.",
          bm: "Ditambah pada waktu skrin hujung minggu.",
        },
        gemCost: 150,
        isActive: true,
      },
    ],
    redemptions: [],
    linkCodes: [],
    drills: [seededDrill],
    mistakeQueue: {
      "child-naddine": [
        {
          nodeCode: "Y5-2.1",
          consecutiveCorrect: 0,
          nextReviewDate: today,
          cleared: false,
          updatedAt: yesterdayIso,
        },
        {
          nodeCode: "Y5-2.3",
          consecutiveCorrect: 0,
          nextReviewDate: today,
          cleared: false,
          updatedAt: yesterdayIso,
        },
      ],
    },
    activityLog: [
      {
        id: "seed-log-1",
        childId: "child-naddine",
        title: {
          en: "Completed Daily Drill (Sample)",
          bm: "Menamatkan Latihan Harian (Sampel)",
        },
        scoreLabel: "4/6",
        gemsEarned: 55,
        createdAt: yesterdayIso,
      },
    ],
  };
}

type RedeemDemoResult =
  | { ok: true; child: ChildProfile }
  | { ok: false; reason: Extract<LinkValidationResult, { ok: false }>["reason"] };

interface DemoStoreContextValue {
  state: DemoState;
  cloudUser: CloudUser | null;
  isCloudMode: boolean;
  cloudLoading: boolean;
  refreshCloudState: () => Promise<void>;
  signOutCloud: () => Promise<void>;
  setActiveChild: (childId: string) => void;
  toggleActiveNode: (childId: string, nodeCode: string) => void;
  setChildYear: (childId: string, schoolYear: SchoolYear) => void;
  createDemoLinkCode: (childId: string) => LinkCodeRecord;
  createLinkCodeAsync: (childId: string) => Promise<LinkCodeRecord | null>;
  redeemDemoLinkCode: (code: string) => RedeemDemoResult;
  redeemLinkCodeAsync: (code: string) => Promise<RedeemDemoResult>;
  startOrResumeTodayDrill: (childId: string) => DailyDrillSession;
  startFreshPracticeDrill: (childId: string) => DailyDrillSession;
  submitDrillAnswer: (
    drillId: string,
    attemptId: string,
    answer: string,
    scratchpadUsed: boolean
  ) => { isCorrect: boolean; gemsAwarded: number; drillCompletedNow: boolean };
  startRetryRound: (drillId: string) => DrillQuestionItem[];
  createReward: (input: {
    titleEn: string;
    titleBm?: string;
    descriptionEn?: string;
    descriptionBm?: string;
    gemCost: number;
  }) => void;
  toggleRewardActive: (rewardId: string) => void;
  deleteReward: (rewardId: string) => void;
  redeemReward: (
    childId: string,
    rewardId: string
  ) => { ok: true } | { ok: false; reason: "not_found" | "inactive" | "insufficient_gems" };
  resolveRedemption: (
    redemptionId: string,
    decision: "approved" | "rejected"
  ) => { ok: true } | { ok: false; reason: "not_found" | "already_resolved" };
  resetDemo: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => buildSeededInitialState());
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [cloudLoading, setCloudLoading] = useState<boolean>(() =>
    isSupabaseConfigured()
  );
  const [hydrated, setHydrated] = useState(false);

  const stateRef = useRef<DemoState>(state);
  stateRef.current = state;
  const cloudUserRef = useRef<CloudUser | null>(cloudUser);
  cloudUserRef.current = cloudUser;
  const isCloudMode = cloudUser !== null;

  const refreshCloudState = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setCloudUser(null);
      setCloudLoading(false);
      return;
    }

    setCloudLoading(true);
    try {
      const res = await fetch("/api/me", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) {
        // Keep existing cached session on transient network/server errors.
        return;
      }
      const data = await res.json();
      if (!data?.authenticated) {
        try {
          window.localStorage.removeItem(CLOUD_CACHE_KEY);
        } catch {
          // Ignore storage errors.
        }
        if (cloudUserRef.current) {
          setCloudUser(null);
          setState(buildSeededInitialState());
        } else {
          setCloudUser(null);
        }
        return;
      }

      const nextUser = data.user as CloudUser;
      const nextChildren: ChildProfile[] = data.children ?? [];
      const nextState: DemoState = {
        activeChildId: nextChildren[0]?.id ?? "",
        children: nextChildren,
        rewards: data.rewards ?? [],
        redemptions: data.redemptions ?? [],
        linkCodes: [],
        drills: data.drills ?? [],
        mistakeQueue: data.mistakeQueue ?? {},
        activityLog: data.activityLog ?? [],
      };
      setCloudUser(nextUser);
      setState(nextState);
      try {
        window.localStorage.setItem(
          CLOUD_CACHE_KEY,
          JSON.stringify({ user: nextUser, state: nextState })
        );
      } catch {
        // Ignore storage quota errors.
      }
    } catch {
      // Keep existing cached session on transient network blips.
    } finally {
      setCloudLoading(false);
    }
  }, []);

  // Hydrate cached cloud session (or local demo state) immediately, then refresh live Supabase state.
  useEffect(() => {
    let hydratedCloud = false;
    const hasAuthCookie =
      typeof document !== "undefined" && document.cookie.includes("sb-");

    try {
      if (isSupabaseConfigured()) {
        const cachedRaw = window.localStorage.getItem(CLOUD_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as {
            user?: CloudUser;
            state?: DemoState;
          };
          if (cached?.user?.id && cached?.state && Array.isArray(cached.state.children)) {
            setCloudUser(cached.user);
            setState(cached.state);
            hydratedCloud = true;
          }
        }
      }

      if (!hydratedCloud && !hasAuthCookie) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<DemoState>;
          if (parsed && Array.isArray(parsed.children) && Array.isArray(parsed.rewards)) {
            const fallback = buildSeededInitialState();
            setState({
              activeChildId: parsed.activeChildId ?? fallback.activeChildId,
              children: parsed.children,
              rewards: parsed.rewards,
              redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
              linkCodes: Array.isArray(parsed.linkCodes) ? parsed.linkCodes : [],
              drills: Array.isArray(parsed.drills) ? parsed.drills : [],
              mistakeQueue:
                parsed.mistakeQueue && typeof parsed.mistakeQueue === "object"
                  ? parsed.mistakeQueue
                  : {},
              activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
            });
          }
        }
      }
    } catch {
      // Fall back to seeded state.
    } finally {
      setHydrated(true);
    }

    if (isSupabaseConfigured()) {
      void refreshCloudState();
    }
  }, [refreshCloudState]);

  // Persist local demo state only when NOT in Cloud Mode.
  useEffect(() => {
    if (!hydrated || isCloudMode || cloudLoading) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors.
    }
  }, [state, hydrated, isCloudMode, cloudLoading]);

  const signOutCloud = useCallback(async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut({ scope: "local" });
    }
    try {
      window.localStorage.removeItem(CLOUD_CACHE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setCloudUser(null);
    setState(buildSeededInitialState());
  }, []);

  const setActiveChild = useCallback((childId: string) => {
    setState((prev) => ({
      ...prev,
      activeChildId: prev.children.some((c) => c.id === childId)
        ? childId
        : prev.activeChildId,
    }));
  }, []);

  const toggleActiveNode = useCallback(
    (childId: string, nodeCode: string) => {
      const target = stateRef.current.children.find((c) => c.id === childId);
      const nextNodes = target
        ? target.activeNodes.includes(nodeCode)
          ? target.activeNodes.filter((code) => code !== nodeCode)
          : [...target.activeNodes, nodeCode]
        : [nodeCode];

      setState((prev) => ({
        ...prev,
        children: prev.children.map((child) =>
          child.id === childId ? { ...child, activeNodes: nextNodes } : child
        ),
      }));

      if (cloudUser?.role === "parent") {
        void fetch(`/api/parent/children/${childId}/topics`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activeNodes: nextNodes }),
        });
      }
    },
    [cloudUser]
  );

  const setChildYear = useCallback((childId: string, schoolYear: SchoolYear) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((child) =>
        child.id === childId ? { ...child, schoolYear } : child
      ),
    }));
  }, []);

  const createDemoLinkCode = useCallback((childId: string): LinkCodeRecord => {
    const record = createLinkCodeRecord(childId);
    setState((prev) => ({
      ...prev,
      linkCodes: [
        record,
        ...prev.linkCodes.filter((c) => c.childId !== childId || c.usedAt !== null),
      ],
    }));
    return record;
  }, []);

  const createLinkCodeAsync = useCallback(
    async (childId: string): Promise<LinkCodeRecord | null> => {
      if (cloudUser?.role === "child") {
        const res = await fetch("/api/link/create-code", { method: "POST" });
        if (!res.ok) return null;
        const data = (await res.json()) as { code: string; expiresAt: string };
        return {
          code: data.code,
          childId: cloudUser.id,
          expiresAt: data.expiresAt,
          usedAt: null,
        };
      }
      return createDemoLinkCode(childId);
    },
    [cloudUser, createDemoLinkCode]
  );

  const redeemDemoLinkCode = useCallback((rawCode: string): RedeemDemoResult => {
    const current = stateRef.current;
    const normalized = rawCode.trim();
    const record = current.linkCodes.find((item) => item.code === normalized);
    const validation = validateLinkCode(record, normalized);
    if (!validation.ok || !record) {
      return { ok: false, reason: validation.ok ? "invalid" : validation.reason };
    }

    const targetChild = current.children.find((c) => c.id === record.childId);
    if (!targetChild) {
      return { ok: false, reason: "invalid" };
    }

    const updatedChild: ChildProfile = { ...targetChild, linkedToParent: true };
    const usedAt = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      activeChildId: updatedChild.id,
      linkCodes: prev.linkCodes.map((item) =>
        item.code === normalized ? { ...item, usedAt } : item
      ),
      children: prev.children.map((c) =>
        c.id === updatedChild.id ? updatedChild : c
      ),
    }));

    return { ok: true, child: updatedChild };
  }, []);

  const redeemLinkCodeAsync = useCallback(
    async (rawCode: string): Promise<RedeemDemoResult> => {
      if (cloudUser?.role === "parent") {
        const res = await fetch("/api/link/redeem-code", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: rawCode.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const reason =
            data?.error === "expired"
              ? "expired"
              : data?.error === "used"
              ? "used"
              : "invalid";
          return { ok: false, reason };
        }

        await refreshCloudState();
        return {
          ok: true,
          child: {
            id: data.childId,
            displayName: data.displayName ?? "Student",
            schoolYear: (data.schoolYear === 1 ? 1 : 5) as SchoolYear,
            linkedToParent: true,
            activeNodes: [],
            completedNodes: [],
            dailyTarget: 10,
            gemsBalance: 0,
            starsTotal: 0,
            currentStreak: 0,
            longestStreak: 0,
            lastDrillDate: null,
          },
        };
      }
      return redeemDemoLinkCode(rawCode);
    },
    [cloudUser, refreshCloudState, redeemDemoLinkCode]
  );

  const startOrResumeTodayDrill = useCallback(
    (childId: string): DailyDrillSession => {
      const current = stateRef.current;
      const today = getLocalDateKey();
      const existing = [...current.drills]
        .reverse()
        .find((d) => d.childId === childId && d.drillDate === today);

      if (existing) return existing;

      const child =
        current.children.find((c) => c.id === childId) ?? current.children[0];
      const nextDrill = buildDailyDrill({
        childId: child.id,
        schoolYear: child.schoolYear,
        activeNodes: child.activeNodes,
        completedNodes: child.completedNodes,
        mistakeQueue: current.mistakeQueue[child.id] ?? [],
        drillDate: today,
        totalQs: child.dailyTarget || 10,
      });

      setState((prev) => ({
        ...prev,
        drills: [...prev.drills, nextDrill],
      }));

      // Sync creation to Supabase if in Cloud Mode (re-hydrates real DB UUIDs).
      if (cloudUser?.role === "child") {
        void fetch("/api/drills/today", { method: "POST" }).then(() =>
          refreshCloudState()
        );
      }

      return nextDrill;
    },
    [cloudUser, refreshCloudState]
  );

  const startFreshPracticeDrill = useCallback((childId: string): DailyDrillSession => {
    const current = stateRef.current;
    const today = getLocalDateKey();
    const child =
      current.children.find((c) => c.id === childId) ?? current.children[0];
    const nextDrill = buildDailyDrill({
      childId: child.id,
      schoolYear: child.schoolYear,
      activeNodes: child.activeNodes,
      completedNodes: child.completedNodes,
      mistakeQueue: current.mistakeQueue[child.id] ?? [],
      drillDate: today,
      totalQs: child.dailyTarget || 10,
    });

    setState((prev) => ({
      ...prev,
      drills: [...prev.drills, nextDrill],
    }));

    return nextDrill;
  }, []);

  const submitDrillAnswer = useCallback(
    (
      drillId: string,
      attemptId: string,
      answer: string,
      scratchpadUsed: boolean
    ): { isCorrect: boolean; gemsAwarded: number; drillCompletedNow: boolean } => {
      const current = stateRef.current;
      const drill = current.drills.find((d) => d.id === drillId);
      if (!drill) {
        return { isCorrect: false, gemsAwarded: 0, drillCompletedNow: false };
      }

      const mainIdx = drill.items.findIndex((item) => item.attemptId === attemptId);
      const retryIdx =
        mainIdx === -1
          ? drill.retryItems.findIndex((item) => item.attemptId === attemptId)
          : -1;

      const targetItem =
        mainIdx >= 0
          ? drill.items[mainIdx]
          : retryIdx >= 0
          ? drill.retryItems[retryIdx]
          : null;

      if (!targetItem || targetItem.childAnswer !== null) {
        return {
          isCorrect: Boolean(targetItem?.isCorrect),
          gemsAwarded: targetItem?.gemsAwarded ?? 0,
          drillCompletedNow: false,
        };
      }

      const isCorrect = answer === targetItem.question.correctAnswer;
      const isRetry = mainIdx === -1;
      const gemsAwarded = isCorrect
        ? isRetry
          ? RETRY_RECOVERY_GEMS
          : GEMS_BY_TIER[targetItem.question.tier]
        : 0;
      const answeredAt = new Date().toISOString();
      const today = getLocalDateKey();

      const updatedItem: DrillQuestionItem = {
        ...targetItem,
        childAnswer: answer,
        isCorrect,
        gemsAwarded,
        scratchpadUsed,
        answeredAt,
      };

      const nextItems =
        mainIdx >= 0
          ? drill.items.map((it, idx) => (idx === mainIdx ? updatedItem : it))
          : drill.items;
      const nextRetryItems =
        retryIdx >= 0
          ? drill.retryItems.map((it, idx) => (idx === retryIdx ? updatedItem : it))
          : drill.retryItems;

      const allMainAnswered = nextItems.every((it) => it.childAnswer !== null);
      const drillCompletedNow = !isRetry && allMainAnswered && !drill.bonusAwarded;
      const bonus = drillCompletedNow ? DAILY_COMPLETION_BONUS : 0;
      const nextScore = nextItems.filter((it) => it.isCorrect).length;
      const nextStars =
        drillCompletedNow || drill.status === "completed"
          ? calculateStars(nextScore, drill.totalQs)
          : drill.starsEarned;
      const nextGemsEarned = drill.gemsEarned + gemsAwarded + bonus;

      const nextDrill: DailyDrillSession = {
        ...drill,
        items: nextItems,
        retryItems: nextRetryItems,
        score: nextScore,
        status: allMainAnswered ? "completed" : "in_progress",
        starsEarned: nextStars,
        gemsEarned: nextGemsEarned,
        bonusAwarded: drill.bonusAwarded || drillCompletedNow,
        completedAt: drillCompletedNow ? answeredAt : drill.completedAt,
      };

      setState((prev) => {
        const existingQueue = prev.mistakeQueue[drill.childId] ?? [];
        const nextQueue = isRetry
          ? existingQueue
          : updateMistakeQueue(
              existingQueue,
              targetItem.question.nodeCode,
              isCorrect,
              today
            );

        const nextChildren = prev.children.map((child) => {
          if (child.id !== drill.childId) return child;
          const streakUpdate = drillCompletedNow
            ? calculateStreakUpdate(
                child.lastDrillDate,
                today,
                child.currentStreak,
                child.longestStreak
              )
            : null;
          return {
            ...child,
            gemsBalance: child.gemsBalance + gemsAwarded + bonus,
            starsTotal: child.starsTotal + (drillCompletedNow ? nextStars : 0),
            currentStreak: streakUpdate?.currentStreak ?? child.currentStreak,
            longestStreak: streakUpdate?.longestStreak ?? child.longestStreak,
            lastDrillDate: streakUpdate?.lastDrillDate ?? child.lastDrillDate,
          };
        });

        const nextActivityLog = drillCompletedNow
          ? [
              {
                id: `log-${Date.now().toString(36)}`,
                childId: drill.childId,
                title: {
                  en: "Completed 10-Question Daily Drill",
                  bm: "Menamatkan Latihan Harian 10 Soalan",
                },
                scoreLabel: `${nextScore}/${drill.totalQs}`,
                gemsEarned: nextGemsEarned,
                createdAt: answeredAt,
              },
              ...prev.activityLog,
            ].slice(0, 50)
          : prev.activityLog;

        return {
          ...prev,
          children: nextChildren,
          drills: prev.drills.map((d) => (d.id === drillId ? nextDrill : d)),
          mistakeQueue: {
            ...prev.mistakeQueue,
            [drill.childId]: nextQueue,
          },
          activityLog: nextActivityLog,
        };
      });

      // Persist answer to Supabase when in Cloud Mode on a DB-backed drill.
      if (cloudUser?.role === "child" && !drillId.startsWith("drill-")) {
        void fetch(`/api/drills/${drillId}/answer`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId, answer, scratchpadUsed }),
        });
      }

      return { isCorrect, gemsAwarded, drillCompletedNow };
    },
    [cloudUser]
  );

  const startRetryRound = useCallback(
    (drillId: string): DrillQuestionItem[] => {
      const current = stateRef.current;
      const drill = current.drills.find((d) => d.id === drillId);
      if (!drill) return [];
      if (drill.retryItems.length > 0) return drill.retryItems;

      const wrongItems = drill.items.filter((it) => it.isCorrect === false);
      const seen = new Set<string>();
      const retryItems: DrillQuestionItem[] = [];

      for (const wrong of wrongItems) {
        if (seen.has(wrong.question.nodeCode)) continue;
        seen.add(wrong.question.nodeCode);
        retryItems.push(
          buildRetryVariation(wrong.question.nodeCode, wrong.question.tier)
        );
      }

      setState((prev) => ({
        ...prev,
        drills: prev.drills.map((d) =>
          d.id === drillId ? { ...d, retryItems } : d
        ),
      }));

      if (cloudUser?.role === "child" && !drillId.startsWith("drill-")) {
        void fetch(`/api/drills/${drillId}/retry`, { method: "POST" }).then(() =>
          refreshCloudState()
        );
      }

      return retryItems;
    },
    [cloudUser, refreshCloudState]
  );

  const createReward = useCallback(
    (input: {
      titleEn: string;
      titleBm?: string;
      descriptionEn?: string;
      descriptionBm?: string;
      gemCost: number;
    }) => {
      const titleEn = input.titleEn.trim();
      const gemCost = Math.max(1, Math.round(input.gemCost));
      if (!titleEn) return;

      const reward: RewardItem = {
        id: `reward-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`,
        title: {
          en: titleEn,
          bm: input.titleBm?.trim() || titleEn,
        },
        description: {
          en: input.descriptionEn?.trim() || "",
          bm: input.descriptionBm?.trim() || input.descriptionEn?.trim() || "",
        },
        gemCost,
        isActive: true,
      };

      setState((prev) => ({
        ...prev,
        rewards: [reward, ...prev.rewards],
      }));

      if (cloudUser?.role === "parent") {
        void fetch("/api/parent/rewards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        }).then(() => refreshCloudState());
      }
    },
    [cloudUser, refreshCloudState]
  );

  const toggleRewardActive = useCallback(
    (rewardId: string) => {
      const target = stateRef.current.rewards.find((r) => r.id === rewardId);
      const nextActive = target ? !target.isActive : true;

      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.map((r) =>
          r.id === rewardId ? { ...r, isActive: nextActive } : r
        ),
      }));

      if (cloudUser?.role === "parent") {
        void fetch(`/api/parent/rewards/${rewardId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: nextActive }),
        });
      }
    },
    [cloudUser]
  );

  const deleteReward = useCallback(
    (rewardId: string) => {
      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.filter((r) => r.id !== rewardId),
      }));

      if (cloudUser?.role === "parent") {
        void fetch(`/api/parent/rewards/${rewardId}`, {
          method: "DELETE",
        });
      }
    },
    [cloudUser]
  );

  const redeemReward = useCallback(
    (childId: string, rewardId: string) => {
      const current = stateRef.current;
      const child = current.children.find((c) => c.id === childId);
      const reward = current.rewards.find((r) => r.id === rewardId);
      if (!child) return { ok: false as const, reason: "not_found" as const };

      const result = requestRewardRedemption(child, reward);
      if (!result.ok) return result;

      setState((prev) => ({
        ...prev,
        children: prev.children.map((c) =>
          c.id === childId ? result.nextChild : c
        ),
        redemptions: [result.redemption, ...prev.redemptions],
      }));

      if (cloudUser?.role === "child") {
        void fetch("/api/rewards/redeem", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rewardId }),
        }).then(() => refreshCloudState());
      }

      return { ok: true as const };
    },
    [cloudUser, refreshCloudState]
  );

  const resolveRedemption = useCallback(
    (redemptionId: string, decision: "approved" | "rejected") => {
      const current = stateRef.current;
      const redemption = current.redemptions.find((r) => r.id === redemptionId);
      if (!redemption) return { ok: false as const, reason: "not_found" as const };
      const child = current.children.find((c) => c.id === redemption.childId);
      if (!child) return { ok: false as const, reason: "not_found" as const };

      const result = resolveRewardRedemption(redemption, child, decision);
      if (!result.ok) return result;

      setState((prev) => ({
        ...prev,
        children: prev.children.map((c) =>
          c.id === child.id ? result.nextChild : c
        ),
        redemptions: prev.redemptions.map((r) =>
          r.id === redemptionId ? result.nextRedemption : r
        ),
      }));

      if (cloudUser?.role === "parent") {
        void fetch(`/api/parent/redemptions/${redemptionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision }),
        });
      }

      return { ok: true as const };
    },
    [cloudUser]
  );

  const resetDemo = useCallback(() => {
    if (isCloudMode) {
      void refreshCloudState();
      return;
    }
    const fresh = buildSeededInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }, [isCloudMode, refreshCloudState]);

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      state,
      cloudUser,
      isCloudMode,
      cloudLoading,
      refreshCloudState,
      signOutCloud,
      setActiveChild,
      toggleActiveNode,
      setChildYear,
      createDemoLinkCode,
      createLinkCodeAsync,
      redeemDemoLinkCode,
      redeemLinkCodeAsync,
      startOrResumeTodayDrill,
      startFreshPracticeDrill,
      submitDrillAnswer,
      startRetryRound,
      createReward,
      toggleRewardActive,
      deleteReward,
      redeemReward,
      resolveRedemption,
      resetDemo,
    }),
    [
      state,
      cloudUser,
      isCloudMode,
      cloudLoading,
      refreshCloudState,
      signOutCloud,
      setActiveChild,
      toggleActiveNode,
      setChildYear,
      createDemoLinkCode,
      createLinkCodeAsync,
      redeemDemoLinkCode,
      redeemLinkCodeAsync,
      startOrResumeTodayDrill,
      startFreshPracticeDrill,
      submitDrillAnswer,
      startRetryRound,
      createReward,
      toggleRewardActive,
      deleteReward,
      redeemReward,
      resolveRedemption,
      resetDemo,
    ]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoStoreProvider");
  }
  return ctx;
}
