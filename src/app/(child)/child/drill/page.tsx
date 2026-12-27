"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gem,
  PenTool,
  RefreshCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { NeuCard } from "@/components/ui/NeuCard";
import { NeuButton } from "@/components/ui/NeuButton";
import { NeuIconWell } from "@/components/ui/NeuIconWell";
import { QuestionVisual } from "@/components/visuals/QuestionVisual";
import { DrillProgressBar } from "@/components/drill/DrillProgressBar";
import { WorkedSolutionCard } from "@/components/drill/WorkedSolutionCard";
import { ScratchpadDrawer } from "@/components/drill/ScratchpadDrawer";
import { DrillSummaryCard } from "@/components/drill/DrillSummaryCard";
import { MathText } from "@/components/ui/MathText";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useDemoStore } from "@/lib/demo/store";
import { playCompleteFanfare, playCorrectChime } from "@/lib/audio/chime";

function DrillContent() {
  const { lang, t } = useLanguage();
  const searchParams = useSearchParams();
  const {
    state,
    setActiveChild,
    startOrResumeTodayDrill,
    startFreshPracticeDrill,
    submitDrillAnswer,
    startRetryRound,
  } = useDemoStore();

  const [drillId, setDrillId] = useState<string | null>(null);
  const [phase, setPhase] = useState<"main" | "retry-offer" | "retry" | "summary">("main");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [padOpen, setPadOpen] = useState(false);
  const [padUsed, setPadUsed] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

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

  // Initialize or resume today's drill
  useEffect(() => {
    if (drillId) return;
    const session = startOrResumeTodayDrill(child.id);
    setDrillId(session.id);

    const firstUnanswered = session.items.findIndex((i) => i.childAnswer === null);
    if (session.status === "completed") {
      setPhase("summary");
    } else if (firstUnanswered >= 0) {
      setCurrentIdx(firstUnanswered);
      setPhase("main");
    }
  }, [child.id, drillId, startOrResumeTodayDrill]);

  const drill = state.drills.find((d) => d.id === drillId) ?? null;

  const activeList =
    phase === "retry" ? drill?.retryItems ?? [] : drill?.items ?? [];
  const currentItem = activeList[currentIdx] ?? null;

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
    setPhase("retry");
  };

  const handlePracticeAgain = () => {
    const fresh = startFreshPracticeDrill(child.id);
    setDrillId(fresh.id);
    setCurrentIdx(0);
    setPadUsed(false);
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

  if (!drill) {
    return (
      <div className="py-16 text-center text-sm font-semibold text-[#6B7280]">
        Loading daily drill...
      </div>
    );
  }

  return (
    <div
      className={`mx-auto space-y-5 md:space-y-6 transition-all duration-300 ${
        padOpen && (phase === "main" || phase === "retry")
          ? "max-w-5xl"
          : "max-w-3xl"
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/child?child=${child.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold text-[#3D4852] neu-btn-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.drill.backToHub}
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSoundOn((prev) => !prev)}
            aria-label={soundOn ? t.drill.muteSound : t.drill.unmuteSound}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-[#3D4852] neu-btn-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
          >
            {soundOn ? (
              <Volume2 className="h-5 w-5 text-[#6C63FF]" />
            ) : (
              <VolumeX className="h-5 w-5 text-[#6B7280]" />
            )}
          </button>

          {phase !== "summary" && phase !== "retry-offer" && (
            <button
              type="button"
              onClick={() => setPadOpen((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-2xl px-4 text-sm font-semibold transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                padOpen
                  ? "neu-inset-sm text-[#6C63FF]"
                  : "neu-btn-secondary text-[#3D4852]"
              }`}
            >
              <PenTool className="h-4 w-4" />
              {padOpen ? t.drill.scratchpadClose : t.drill.scratchpadOpen}
            </button>
          )}
        </div>
      </div>

      {/* Phase: Summary */}
      {phase === "summary" && (
        <DrillSummaryCard
          drill={drill}
          child={child}
          onPracticeAgain={handlePracticeAgain}
        />
      )}

      {/* Phase: Optional Fresh Retry Offer */}
      {phase === "retry-offer" && (
        <NeuCard padding="lg" className="mx-auto max-w-2xl space-y-6 text-center">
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
      )}

      {/* Phase: Question Screen (Main or Retry) */}
      {(phase === "main" || phase === "retry") && currentItem && (
        <>
          <div className="space-y-2">
            <DrillProgressBar
              currentIndex={currentIdx}
              total={activeList.length}
              slotType={currentItem.slotType}
              tier={currentItem.question.tier}
            />
            <p className="text-center text-xs font-medium text-[#6B7280]">
              {t.drill.noTimerNote}
            </p>
          </div>

          <div
            className={
              padOpen
                ? "grid gap-6 lg:grid-cols-12 lg:items-start"
                : "space-y-6"
            }
          >
          <NeuCard
            padding="md"
            className={`space-y-5 md:space-y-6 ${padOpen ? "lg:col-span-7" : ""}`}
          >
            <h2 className="font-display text-lg font-bold leading-relaxed text-[#3D4852] sm:text-xl md:text-2xl">
              <MathText text={currentItem.question.prompt[lang]} />
            </h2>

            {currentItem.question.visual && (
              <QuestionVisual visual={currentItem.question.visual} lang={lang} />
            )}

            {/* Answer Options */}
            <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
              {(currentItem.question.options ?? []).map((option) => {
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
                    className={`min-h-16 inline-flex items-center justify-center rounded-2xl border border-transparent px-5 py-4 text-center text-lg md:text-xl font-bold select-none transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC] ${
                      answered ? "cursor-default" : "cursor-pointer hover:-translate-y-0.5 active:scale-[0.98]"
                    } ${stateClasses}`}
                  >
                    <MathText text={option} />
                  </button>
                );
              })}
            </div>

            {/* Immediate Feedback */}
            {currentItem.childAnswer !== null && (
              <div className="space-y-5 pt-2">
                {currentItem.isCorrect ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-5 py-4 neu-inset">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-7 w-7 text-[#38B2AC]" />
                      <span className="font-display text-lg font-extrabold text-[#3D4852]">
                        {t.drill.correctBanner}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#38B2AC] px-4 py-1.5 text-sm font-bold text-white">
                      <Gem className="h-4 w-4" />+{currentItem.gemsAwarded}{" "}
                      {t.child.gemUnit}
                    </span>
                  </div>
                ) : (
                  <WorkedSolutionCard
                    question={currentItem.question}
                    childAnswer={currentItem.childAnswer}
                    isRetry={phase === "retry"}
                  />
                )}

                <div className="flex justify-end">
                  <NeuButton
                    variant="primary"
                    size="lg"
                    onClick={handleNext}
                    className="w-full sm:w-auto"
                  >
                    {currentIdx + 1 < activeList.length
                      ? t.drill.nextQuestion
                      : t.drill.finishDrill}
                    <ArrowRight className="h-5 w-5" />
                  </NeuButton>
                </div>
              </div>
            )}
          </NeuCard>

          <div className={padOpen ? "lg:col-span-5 lg:sticky lg:top-24" : ""}>
            <ScratchpadDrawer
              open={padOpen}
              layout={padOpen ? "side" : "bottom"}
              resetSignal={currentItem.attemptId}
              onClose={() => setPadOpen(false)}
              onDrawUsed={() => setPadUsed(true)}
            />
          </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function DrillPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-[#6B7280]">Loading...</div>}>
      <DrillContent />
    </Suspense>
  );
}
