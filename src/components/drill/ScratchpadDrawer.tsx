"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser, Undo2, X } from "lucide-react";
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
  onClose,
  onDrawUsed,
}: {
  open: boolean;
  resetSignal: string;
  layout?: "side" | "bottom";
  onClose: () => void;
  onDrawUsed: () => void;
}) {
  const { t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const [color, setColor] = useState<string>("#3D4852");
  const [strokeCount, setStrokeCount] = useState(0);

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

    // Subtle lined working background
    ctx.save();
    ctx.strokeStyle = "rgba(107, 114, 128, 0.16)";
    ctx.lineWidth = 1;
    for (let y = 32; y < height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();

    const drawOne = (stroke: Stroke) => {
      if (stroke.points.length < 1) return;
      ctx.save();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      const first = stroke.points[0];
      ctx.moveTo(first.x, first.y);
      if (stroke.points.length === 1) {
        ctx.lineTo(first.x + 0.1, first.y + 0.1);
      } else {
        for (let i = 1; i < stroke.points.length; i += 1) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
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
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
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
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(timer);
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [open, layout, syncCanvasSize]);

  // Clear pad when advancing to a new question
  useEffect(() => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    setStrokeCount(0);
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

  return (
    <div
      className={
        layout === "side"
          ? "rounded-t-[32px] lg:rounded-[32px] bg-[#E0E5EC] neu-extruded pb-safe lg:pb-0"
          : "rounded-[32px] p-5 md:p-6 neu-extruded space-y-4"
      }
    >
      <div className={layout === "side" ? "p-4 lg:p-5 space-y-3" : "space-y-4"}>
      {layout === "side" && (
        <div className="mx-auto h-1.5 w-12 rounded-full bg-[#A3B1C6]/60 lg:hidden" />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-display text-sm font-bold text-[#3D4852]">
          {t.drill.scratchpadTitle}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          {/* Pen colors */}
          <div className="inline-flex items-center gap-1.5 rounded-xl p-1.5 neu-inset-sm">
            {PEN_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColor(c.hex)}
                aria-label={`${c.label} pen`}
                className={`h-7 w-7 rounded-full transition-transform duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6C63FF] ${
                  color === c.hex ? "scale-110 ring-2 ring-[#E0E5EC]" : "opacity-75 hover:opacity-100"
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

      <div className="overflow-hidden rounded-[24px] neu-inset-deep">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`w-full cursor-crosshair touch-none ${
            layout === "side" ? "h-52 sm:h-64 lg:h-[420px]" : "h-52 sm:h-64"
          }`}
        />
      </div>
      </div>
    </div>
  );
}
