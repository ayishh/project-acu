"use client";

import { BookmarkCheck, Lightbulb } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import type { GeneratedQuestion } from "@/types";

export function WorkedSolutionCard({
  question,
  childAnswer,
  isRetry,
}: {
  question: GeneratedQuestion;
  childAnswer: string;
  isRetry: boolean;
}) {
  const { lang, t } = useLanguage();
  const steps = question.steps[lang];

  return (
    <div className="rounded-[24px] p-5 md:p-6 neu-inset space-y-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#6C63FF]/15 text-[#6C63FF]">
          <Lightbulb className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-lg font-extrabold text-[#3D4852]">
            {t.drill.wrongBanner}
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#6B7280]">
            {t.drill.yourAnswer}:{" "}
            <strong className="text-[#3D4852]">
              <MathText text={childAnswer} />
            </strong>{" "}
            · {t.drill.correctAnswer}:{" "}
            <strong className="text-[#38B2AC]">
              <MathText text={question.correctAnswer} />
            </strong>
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
          {t.drill.workedStepsTitle}
        </p>
        <ol className="space-y-2">
          {steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl px-4 py-3 text-sm text-[#3D4852] neu-extruded-sm"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6C63FF] text-xs font-bold text-white">
                {idx + 1}
              </span>
              <span className="leading-relaxed">
                <MathText text={step} />
              </span>
            </li>
          ))}
        </ol>
      </div>

      {!isRetry && (
        <div className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#6B7280] neu-inset-sm">
          <BookmarkCheck className="h-4 w-4 shrink-0 text-[#38B2AC]" />
          <span>{t.drill.addedToReview}</span>
        </div>
      )}
    </div>
  );
}
