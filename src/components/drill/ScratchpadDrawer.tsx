"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Eraser, Undo2, X } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  points: Point[];
}

const PEN_COLORS = [
  { hex: "#3D4852", label: "Slate" },
  { hex: "#6C63FF", label: "Violet" },
  { hex: "#38B2AC", label: "Teal" },
] as const;

export function ScratchpadDrawer({
  open,
  resetSignal,
  layout = "bottom",
  questionPrompt,
  onClose,
  onDrawUsed,
}: {
  open: boolean;
  resetSignal: string;
  layout?: "side" | "bottom";
  questionPrompt?: string;
  onClose: () => void;
  onDrawUsed: () => void;
}) {
  const { lang, t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const [color, setColor] = useState<string>("#3D4852");
  const [strokeCount, setStrokeCount] = useState(0);
  const [promptExpanded, setPromptExpanded] = useState(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Subtle math exercise-book square grid (buku petak) for column alignment
    const gridSize = 36;
    ctx.save();
    ctx.strokeStyle = "rgba(107, 114, 128, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gridSize; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = gridSize; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    ctx.restore();

    const drawOne = (stroke: Stroke) => {
      const pts = stroke.points;
      if (pts.length < 1) return;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      } else if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
      } else {
        for (let i = 1; i < pts.length - 1; i += 1) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
      ctx.restore();
    };

    for (const s of strokesRef.current) drawOne(s);
    if (currentStrokeRef.current) drawOne(currentStrokeRef.current);
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const nextW = Math.round(rect.width * dpr);
    const nextH = Math.round(rect.height * dpr);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      canvas.width = nextW;
      canvas.height = nextH;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    redraw();
  }, [redraw]);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(syncCanvasSize);
    const timer = window.setTimeout(syncCanvasSize, 150);
    window.addEventListener("resize", syncCanvasSize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && canvasWrapRef.current) {
      observer = new ResizeObserver(() => {
        syncCanvasSize();
      });
      observer.observe(canvasWrapRef.current);
    }

    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(timer);
      window.removeEventListener("resize", syncCanvasSize);
      observer?.disconnect();
    };
  }, [open, layout, promptExpanded, syncCanvasSize]);

  // Clear pad when advancing to a new question
  useEffect(() => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    setStrokeCount(0);
    setPromptExpanded(false);
    redraw();
  }, [resetSignal, redraw]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    currentStrokeRef.current = { color, points: [pt] };
    onDrawUsed();
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!currentStrokeRef.current) return;
    currentStrokeRef.current.points.push(getPoint(e));
    redraw();
  };

  const handlePointerUp = () => {
    if (!currentStrokeRef.current) return;
    strokesRef.current.push(currentStrokeRef.current);
    currentStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleUndo = () => {
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleClear = () => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    setStrokeCount(0);
    redraw();
  };

  if (!open) return null;

  if (layout === "side") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#E0E5EC] lg:static lg:z-auto lg:block lg:rounded-[32px] lg:p-5 lg:shadow-[9px_9px_16px_rgb(163_177_198_/_0.6),-9px_-9px_16px_rgb(255_255_255_/_0.5)] lg:space-y-3">
        {/* Mobile Top Question Reminder */}
        <div className="shrink-0 pt-safe lg:hidden">
          <div className="px-3 pt-2 pb-1.5">
            <div className="flex items-start justify-between gap-2.5 rounded-2xl px-3.5 py-2.5 neu-inset">
              {questionPrompt ? (
                <button
                  type="button"
                  onClick={() => setPromptExpanded((prev) => !prev)}
                  className={`min-w-0 flex-1 text-left font-display text-sm sm:text-base font-bold leading-snug text-[#3D4852] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] rounded-lg ${
                    promptExpanded ? "" : "line-clamp-3"
                  }`}
                >
                  <MathText text={questionPrompt} />
                </button>
              ) : (
                <span className="font-display text-sm font-bold text-[#3D4852]">
                  {t.drill.scratchpadTitle}
                </span>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label={t.drill.scratchpadClose}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#6B7280] neu-btn-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop / Landscape Tablet Header */}
        <div className="hidden lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-2">
          <span className="font-display text-sm font-bold text-[#3D4852]">
            {t.drill.scratchpadTitle}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-xl p-1.5 neu-inset-sm">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  aria-label={`${c.label} pen`}
                  className={`h-7 w-7 rounded-full transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                    color === c.hex
                      ? "scale-110 ring-2 ring-[#E0E5EC]"
                      : "opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleUndo}
              disabled={strokeCount === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" />
              {t.drill.scratchpadUndo}
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={strokeCount === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer"
            >
              <Eraser className="h-4 w-4" />
              {t.drill.scratchpadClear}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.drill.scratchpadClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#6B7280] neu-btn-secondary cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Full-Height Finger Drawing Grid Canvas */}
        <div className="flex-1 min-h-0 px-3 py-1.5 flex flex-col lg:block lg:p-0">
          <div
            ref={canvasWrapRef}
            className="flex-1 min-h-0 overflow-hidden rounded-[24px] neu-inset-deep lg:flex-none"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block h-full w-full cursor-crosshair touch-none lg:h-[460px]"
            />
          </div>
        </div>

        {/* Mobile Bottom Finger Toolbar */}
        <div className="shrink-0 pb-safe lg:hidden">
          <div className="px-3 pt-1.5 pb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-2xl p-1.5 neu-inset-sm">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    aria-label={`${c.label} pen`}
                    className={`h-8 w-8 rounded-full transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                      color === c.hex
                        ? "scale-110 ring-2 ring-[#E0E5EC]"
                        : "opacity-75 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleUndo}
                disabled={strokeCount === 0}
                aria-label={t.drill.scratchpadUndo}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
              >
                <Undo2 className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={strokeCount === 0}
                aria-label={t.drill.scratchpadClear}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF]"
              >
                <Eraser className="h-5 w-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-2xl px-4 text-sm font-bold neu-btn-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#E0E5EC]"
            >
              <Check className="h-4 w-4" />
              {lang === "bm" ? "Selesai" : "Done"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[32px] p-5 md:p-6 neu-extruded space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-sm font-bold text-[#3D4852]">
          {t.drill.scratchpadTitle}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl p-1.5 neu-inset-sm">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
                aria-label={`${c.label} pen`}
                className={`h-7 w-7 rounded-full transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                  color === c.hex
                    ? "scale-110 ring-2 ring-[#E0E5EC]"
                    : "opacity-75 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="h-4 w-4" />
            {t.drill.scratchpadUndo}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={strokeCount === 0}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#3D4852] neu-btn-secondary disabled:opacity-40 cursor-pointer"
          >
            <Eraser className="h-4 w-4" />
            {t.drill.scratchpadClear}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.drill.scratchpadClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#6B7280] neu-btn-secondary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={canvasWrapRef}
        className="overflow-hidden rounded-[24px] neu-inset-deep"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-56 sm:h-64 w-full cursor-crosshair touch-none"
        />
      </div>
    </div>
  );
}
