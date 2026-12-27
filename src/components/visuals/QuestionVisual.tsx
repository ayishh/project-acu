"use client";

import type { Language, VisualPayload } from "@/types";
import { NumberBondSvg } from "./NumberBondSvg";
import { CoinsNotesSvg } from "./CoinsNotesSvg";
import { ClockHoursSvg } from "./ClockHoursSvg";
import { CmRulerSvg } from "./CmRulerSvg";
import { PictographSvg } from "./PictographSvg";
import { FractionBarSvg } from "./FractionBarSvg";
import { PolygonSvg } from "./PolygonSvg";
import { CompositeAreaSvg } from "./CompositeAreaSvg";
import { Volume3DSvg } from "./Volume3DSvg";
import { CoordGridSvg } from "./CoordGridSvg";
import { PieChartSvg } from "./PieChartSvg";
import { BarChartSvg } from "./BarChartSvg";

export function QuestionVisual({
  visual,
  lang,
}: {
  visual: VisualPayload;
  lang: Language;
}) {
  const d = visual.data;

  const renderGraphic = () => {
    switch (visual.type) {
      case "number_bond":
        return (
          <NumberBondSvg
            whole={Number(d.whole ?? 10)}
            left={Number(d.left ?? 4)}
            right={Number(d.right ?? 6)}
            missing={(d.missing as "whole" | "left" | "right") ?? "whole"}
          />
        );
      case "coins_notes":
        return (
          <CoinsNotesSvg
            items={(d.items as Array<{ kind: "coin" | "note"; label: string; valueSen: number }>) ?? []}
          />
        );
      case "clock_hours":
        return <ClockHoursSvg hour={Number(d.hour ?? 3)} />;
      case "cm_ruler":
        return (
          <CmRulerSvg
            lengthCm={Number(d.lengthCm ?? 6)}
            maxCm={Number(d.maxCm ?? 15)}
            label={lang === "bm" ? (d.labelBm as string) : (d.labelEn as string)}
          />
        );
      case "pictograph":
        return (
          <PictographSvg
            titleEn={String(d.titleEn ?? "")}
            titleBm={String(d.titleBm ?? "")}
            rows={(d.rows as Array<{ labelEn: string; labelBm: string; count: number }>) ?? []}
            lang={lang}
          />
        );
      case "fraction_bar":
        return (
          <FractionBarSvg
            whole={Number(d.whole ?? 0)}
            numerator={Number(d.numerator ?? 1)}
            denominator={Number(d.denominator ?? 2)}
          />
        );
      case "polygon":
        return (
          <PolygonSvg
            sides={d.sides ? Number(d.sides) : undefined}
            showAngle={Boolean(d.showAngle)}
            shape={d.shape ? String(d.shape) : undefined}
            pattern={Array.isArray(d.pattern) ? (d.pattern as string[]) : undefined}
          />
        );
      case "composite_area":
        return (
          <CompositeAreaSvg
            w1={Number(d.w1 ?? 6)}
            h1={Number(d.h1 ?? 5)}
            w2={Number(d.w2 ?? 4)}
            h2={Number(d.h2 ?? 4)}
          />
        );
      case "volume_3d":
        return (
          <Volume3DSvg
            boxA={d.boxA as { l: number; w: number; h: number }}
            boxB={d.boxB as { l: number; w: number; h: number }}
          />
        );
      case "coord_grid":
        return (
          <CoordGridSvg
            pointA={d.pointA as [number, number]}
            pointB={d.pointB as [number, number]}
          />
        );
      case "pie_chart":
        return (
          <PieChartSvg
            total={Number(d.total ?? 100)}
            slices={(d.slices as Array<{ labelEn: string; labelBm: string; percent: number; color: string }>) ?? []}
            lang={lang}
          />
        );
      case "bar_chart":
        return (
          <BarChartSvg
            labels={(d.labels as string[]) ?? []}
            values={(d.values as number[]) ?? []}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="my-1 sm:my-2 rounded-[24px] p-3 sm:p-4 neu-inset [&_svg]:max-h-36 sm:[&_svg]:max-h-52 [&_svg]:mx-auto">
      {renderGraphic()}
    </div>
  );
}
