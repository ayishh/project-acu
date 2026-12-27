"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gem,
  Lightbulb,
  PenTool,
  RefreshCw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { LangToggle } from "@/components/ui/LangToggle";
import { QuestionVisual } from "@/components/visuals/QuestionVisual";
import { DrillProgressBar } from "@/components/drill/DrillProgressBar";
import { WorkedSolutionCard } from "@/components/drill/WorkedSolutionCard";
import { ScratchpadDrawer } from "@/components/drill/ScratchpadDrawer";
import { DrillSummaryCard } from "@/components/drill/DrillSummaryCard";
import { MathText } from "@/components/ui/MathText";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { playCompleteFanfare, playCorrectChime } from "@/lib/audio/chime";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function DrillContent() {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    state,
    cloudUser,
    cloudLoading,
    setActiveChild,
    startOrResumeTodayDrill,
    startFreshPracticeDrill,
    submitDrillAnswer,
    startRetryRound,
  } = useDemoStore();
  const supabaseReady = isSupabaseConfigured();

  const [drillId, setDrillId] = useState<string | null>(null);
  const [phase, setPhase] = useState<"main" | "retry-offer" | "retry" | "summary">("main");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [padOpen, setPadOpen] = useState(false);
  const [padUsed, setPadUsed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [solutionMinimized, setSolutionMinimized] = useState(false);

  const requestedChild = searchParams.get("child");
  const child =
    state.children.find(
      (c) => c.id === (requestedChild ?? state.activeChildId)
    ) ?? state.children[0];

  useEffect(() => {
    if (requestedChild && state.children.some((c) => c.id === requestedChild)) {
      setActiveChild(requestedChild);
    }
  }, [requestedChild, state.children, setActiveChild]);

  useEffect(() => {
    if (supabaseReady && !cloudLoading && !cloudUser) {
      router.replace("/login");
    }
  }, [supabaseReady, cloudLoading, cloudUser, router]);

  // Initialize or resume today's drill
  useEffect(() => {
    if (drillId || !child || (supabaseReady && !cloudUser)) return;
    const session = startOrResumeTodayDrill(child.id);
    setDrillId(session.id);

    const firstUnanswered = session.items.findIndex((i) => i.childAnswer === null);
    if (session.status === "completed") {
      setPhase("summary");
    } else if (firstUnanswered >= 0) {
      setCurrentIdx(firstUnanswered);
      setPhase("main");
    }
  }, [child, drillId, startOrResumeTodayDrill, supabaseReady, cloudUser]);

  const drill = state.drills.find((d) => d.id === drillId) ?? null;

  const activeList =
    phase === "retry" ? drill?.retryItems ?? [] : drill?.items ?? [];
  const currentItem = activeList[currentIdx] ?? null;
  const isActiveQuestion =
    (phase === "main" || phase === "retry") && currentItem !== null;

  useEffect(() => {
    setSolutionMinimized(false);
  }, [currentItem?.attemptId]);

  const handleSelectOption = (option: string) => {
    if (!drill || !currentItem || currentItem.childAnswer !== null) return;
    const res = submitDrillAnswer(drill.id, currentItem.attemptId, option, padUsed);
    if (soundOn) {
      if (res.drillCompletedNow) playCompleteFanfare();
      else if (res.isCorrect) playCorrectChime();
    }
  };

  const handleNext = () => {
    if (!drill) return;
    setPadUsed(false);
    setSolutionMinimized(false);

    if (currentIdx + 1 < activeList.length) {
      setCurrentIdx((prev) => prev + 1);
      return;
    }

    if (phase === "main") {
      const wrongCount = drill.items.filter((i) => i.isCorrect === false).length;
      if (wrongCount > 0 && drill.retryItems.length === 0) {
        setPhase("retry-offer");
      } else {
        setPhase("summary");
      }
      return;
    }

    setPhase("summary");
  };

  const handleStartRetry = () => {
    if (!drill) return;
    const items = startRetryRound(drill.id);
    if (items.length === 0) {
      setPhase("summary");
      return;
    }
    setCurrentIdx(0);
    setPadUsed(false);
    setSolutionMinimized(false);
    setPhase("retry");
  };

  const handlePracticeAgain = () => {
    const fresh = startFreshPracticeDrill(child.id);
    setDrillId(fresh.id);
    setCurrentIdx(0);
    setPadUsed(false);
    setSolutionMinimized(false);
    setPhase("main");
  };

  // Keyboard shortcuts: 1-4 selects an option; Enter moves to next question.
  useEffect(() => {
    if (phase !== "main" && phase !== "retry") return;
    if (!currentItem) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;

      const options = currentItem.question.options ?? [];
      if (currentItem.childAnswer === null) {
        if (["1", "2", "3", "4"].includes(event.key)) {
          const idx = Number(event.key) - 1;
          if (options[idx]) {
            event.preventDefault();
            handleSelectOption(options[idx]);
          }
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (supabaseReady && !cloudUser) {
    return null;
  }

  if (!drill) {
    return (
      <div className="flex h-full items-center justify-center text-sm font-semibold text-[#6B7280]">
        Loading daily drill...
      </div>
    );
  }

  const options = currentItem?.question.options ?? [];
  const useTwoCol =
    options.length > 0 && options.every((opt) => opt.length <= 16);
  const nextLabel =
    currentIdx + 1 < activeList.length
      ? t.drill.nextQuestion
      : t.drill.finishDrill;

  return (
    <div
      className={`mx-auto flex h-full w-full flex-col overflow-hidden transition-all duration-300 ${
        padOpen && isActiveQuestion ? "max-w-5xl" : "max-w-3xl"
      }`}
    >
      {/* Unified Slim Focus Header */}
      <div className="shrink-0 pt-safe">
        <div className="px-3 pt-2 pb-2 sm:px-6 sm:pt-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/child?child=${child.id}`}
              aria-label={t.drill.backToHub}
              className="inline-flex h-11 w-11 sm:w-auto sm:px-3.5 shrink-0 items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-[#3D4852] neu-btn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC]"
            >
              <ArrowLeft className="h-5 w-5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">{t.drill.backToHub}</span>
            </Link>

            <div className="flex items-center gap-2">
              <LangToggle compact />

              <button
                type="button"
                onClick={() => setSoundOn((prev) => !prev)}
                aria-label={soundOn ? t.drill.muteSound : t.drill.unmuteSound}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#3D4852] neu-btn-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC]"
              >
                {soundOn ? (
                  <Volume2 className="h-5 w-5 text-[#6C63FF]" />
                ) : (
                  <VolumeX className="h-5 w-5 text-[#6B7280]" />
                )}
              </button>

              {isActiveQuestion && (
                <button
                  type="button"
                  onClick={() => setPadOpen((prev) => !prev)}
                  aria-label={
                    padOpen ? t.drill.scratchpadClose : t.drill.scratchpadOpen
                  }
                  className={`inline-flex h-11 w-11 sm:w-auto sm:px-3.5 shrink-0 items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
                    padOpen
                      ? "neu-inset-sm text-[#6C63FF]"
                      : "neu-btn-secondary text-[#3D4852]"
                  }`}
                >
                  <PenTool className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {padOpen ? t.drill.scratchpadClose : t.drill.scratchpadOpen}
                  </span>
                </button>
              )}
            </div>
          </div>

          {isActiveQuestion && currentItem && (
            <DrillProgressBar
              compact
              currentIndex={currentIdx}
              total={activeList.length}
              slotType={currentItem.slotType}
              tier={currentItem.question.tier}
            />
          )}
        </div>
      </div>

      {/* Phase: Summary */}
      {phase === "summary" && (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
          <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center pb-safe">
            <DrillSummaryCard
              drill={drill}
              child={child}
              onPracticeAgain={handlePracticeAgain}
            />
          </div>
        </div>
      )}

      {/* Phase: Optional Fresh Retry Offer */}
      {phase === "retry-offer" && (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
          <div className="flex min-h-full flex-col justify-center pb-safe">
            <NeuCard padding="lg" className="mx-auto w-full max-w-2xl space-y-6 text-center">
              <NeuIconWell size="lg" className="mx-auto">
                <RefreshCw className="h-8 w-8 text-[#38B2AC]" />
              </NeuIconWell>
              <div className="space-y-2">
                <h1 className="font-display text-2xl font-extrabold text-[#3D4852] md:text-3xl">
                  {t.drill.retryPromptTitle}
                </h1>
                <p className="mx-auto max-w-md text-sm text-[#6B7280] md:text-base">
                  {t.drill.retryPromptBody}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                <NeuButton variant="teal" size="lg" onClick={handleStartRetry}>
                  <RefreshCw className="h-5 w-5" />
                  {t.drill.startRetryBtn}
                </NeuButton>
                <NeuButton
                  variant="secondary"
                  size="lg"
                  onClick={() => setPhase("summary")}
                >
                  {t.drill.skipRetryBtn}
                </NeuButton>
              </div>
            </NeuCard>
          </div>
        </div>
      )}

      {/* Phase: Active Question Screen */}
      {isActiveQuestion && currentItem && (
        <>
          {/* Middle Scroll-Safe Question Stage */}
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-2 sm:px-6 sm:py-3">
            <div
              className={
                padOpen
                  ? "min-h-full flex flex-col justify-center lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start"
                  : "min-h-full flex flex-col justify-center lg:block"
              }
            >
              <NeuCard
                padding="none"
                className={`p-4 sm:p-6 md:p-7 space-y-3.5 sm:space-y-5 ${
                  padOpen ? "lg:col-span-7" : ""
                }`}
              >
                <h2 className="font-display text-lg font-bold leading-snug text-[#3D4852] sm:text-xl md:text-2xl">
                  <MathText text={currentItem.question.prompt[lang]} />
                </h2>

                {currentItem.question.visual && (
                  <QuestionVisual visual={currentItem.question.visual} lang={lang} />
                )}

                {/* Smart 2×2 Option Grid */}
                <div
                  className={
                    useTwoCol
                      ? "grid grid-cols-2 gap-3 sm:gap-4"
                      : "grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5"
                  }
                >
                  {options.map((option) => {
                    const answered = currentItem.childAnswer !== null;
                    const isSelected = currentItem.childAnswer === option;
                    const isRightOption =
                      option === currentItem.question.correctAnswer;

                    let stateClasses = "neu-btn-secondary text-[#3D4852]";
                    if (answered) {
                      if (isRightOption) {
                        stateClasses = "neu-btn-teal text-white";
                      } else if (isSelected && !isRightOption) {
                        stateClasses =
                          "neu-inset-deep text-[#6B7280] opacity-90";
                      } else {
                        stateClasses = "neu-inset-sm text-[#6B7280] opacity-60";
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectOption(option)}
                        className={`min-h-14 sm:min-h-16 inline-flex items-center justify-center rounded-2xl border border-transparent px-3 sm:px-5 py-3 sm:py-4 text-center text-base sm:text-lg md:text-xl font-bold select-none transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
                          answered
                            ? "cursor-default"
                            : "cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]"
                        } ${stateClasses}`}
                      >
                        <MathText text={option} />
                      </button>
                    );
                  })}
                </div>

                {/* Desktop/Landscape Tablet inline worked solution */}
                {currentItem.childAnswer !== null && !currentItem.isCorrect && (
                  <div className="hidden lg:block pt-2">
                    <WorkedSolutionCard
                      question={currentItem.question}
                      childAnswer={currentItem.childAnswer}
                      isRetry={phase === "retry"}
                    />
                  </div>
                )}
              </NeuCard>

              {/* Kept mounted so finger working persists when toggling back to options */}
              <div className={padOpen ? "lg:col-span-5" : "hidden"}>
                <ScratchpadDrawer
                  open={padOpen}
                  layout="side"
                  questionPrompt={currentItem.question.prompt[lang]}
                  resetSignal={currentItem.attemptId}
                  onClose={() => setPadOpen(false)}
                  onDrawUsed={() => setPadUsed(true)}
                />
              </div>
            </div>
          </div>

          {/* Bottom Action Dock: Answered Correct (all sizes) */}
          {currentItem.childAnswer !== null && currentItem.isCorrect && (
            <div className="shrink-0 pb-safe">
              <div className="px-3 pt-2 pb-3 sm:px-6 sm:pb-5">
                <div className="flex items-center justify-between gap-3 rounded-[24px] px-4 py-2.5 sm:px-5 sm:py-3 neu-extruded">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-[#38B2AC]" />
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                      <span className="font-display text-sm sm:text-base font-extrabold text-[#3D4852] truncate">
                        {t.drill.correctBanner}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#38B2AC] px-2.5 py-0.5 text-xs font-bold text-white shrink-0">
                        <Gem className="h-3.5 w-3.5" />+{currentItem.gemsAwarded}{" "}
                        {t.child.gemUnit}
                      </span>
                    </div>
                  </div>
                  <NeuButton
                    variant="primary"
                    size="md"
                    onClick={handleNext}
                    className="shrink-0 whitespace-nowrap"
                  >
                    {nextLabel}
                    <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </NeuButton>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Dock & Slide-Up Sheet: Answered Wrong */}
          {currentItem.childAnswer !== null && !currentItem.isCorrect && (
            <>
              {/* Phone & Portrait Tablet Slide-Up Bottom Sheet */}
              {!solutionMinimized ? (
                <div className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden">
                  <button
                    type="button"
                    aria-label="Hide steps"
                    onClick={() => setSolutionMinimized(true)}
                    className="absolute inset-0 bg-[#3D4852]/25 backdrop-blur-[2px]"
                  />
                  <div className="relative max-h-[82dvh] flex flex-col rounded-t-[32px] bg-[#E0E5EC] shadow-[0_-10px_30px_rgb(163_177_198_/_0.65)] pb-safe">
                    <div className="shrink-0 flex items-center justify-between px-5 pt-3 pb-2">
                      <div className="w-10" aria-hidden="true" />
                      <div className="h-1.5 w-12 rounded-full bg-[#A3B1C6]/60" />
                      <button
                        type="button"
                        onClick={() => setSolutionMinimized(true)}
                        aria-label="Hide steps"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#6B7280] neu-btn-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-3">
                      <WorkedSolutionCard
                        question={currentItem.question}
                        childAnswer={currentItem.childAnswer}
                        isRetry={phase === "retry"}
                      />
                    </div>
                    <div className="shrink-0 px-4 pt-2 pb-4">
                      <NeuButton
                        variant="primary"
                        size="lg"
                        onClick={handleNext}
                        className="w-full"
                      >
                        {nextLabel}
                        <ArrowRight className="h-5 w-5" />
                      </NeuButton>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="shrink-0 pb-safe lg:hidden">
                  <div className="px-3 pt-2 pb-3 flex items-center justify-between gap-3">
                    <NeuButton
                      variant="secondary"
                      size="md"
                      onClick={() => setSolutionMinimized(false)}
                      className="shrink-0"
                    >
                      <Lightbulb className="h-4 w-4 text-[#6C63FF]" />
                      {lang === "bm" ? "Lihat Langkah" : "Show Steps"}
                    </NeuButton>
                    <NeuButton
                      variant="primary"
                      size="md"
                      onClick={handleNext}
                      className="flex-1 whitespace-nowrap"
                    >
                      {nextLabel}
                      <ArrowRight className="h-4 w-4" />
                    </NeuButton>
                  </div>
                </div>
              )}

              {/* Desktop / Landscape Tablet Bottom Dock */}
              <div className="hidden lg:block shrink-0 px-6 pb-5 pt-2">
                <div className="flex justify-end">
                  <NeuButton variant="primary" size="lg" onClick={handleNext}>
                    {nextLabel}
                    <ArrowRight className="h-5 w-5" />
                  </NeuButton>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function DrillPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center text-[#6B7280]">
          Loading...
        </div>
      }
    >
      <DrillContent />
    </Suspense>
  );
}
