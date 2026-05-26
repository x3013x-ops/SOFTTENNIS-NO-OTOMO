"use client";

import { memo, useCallback, useEffect, useRef } from "react";
import type { StrokePoint, WindDirection } from "@/lib/types";
import { WIND_DESCRIPTIONS, WIND_DIRECTIONS } from "@/lib/types";

const MIN_POINT_DIST_SQ = 0.0008;

type TennisCourtCanvasProps = {
  /** 確定済み軌道（親 state）。描画中は Canvas 内のみ更新し、終了時に onStrokeEnd */
  committedPoints: StrokePoint[];
  onStrokeEnd: (points: StrokePoint[]) => void;
  windDir: WindDirection;
  onWindChange: (dir: WindDirection) => void;
};

function normalizedPoint(
  clientX: number,
  clientY: number,
  rect: DOMRect,
): StrokePoint {
  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  return {
    x: Math.max(-0.2, Math.min(1.2, (clientX - rect.left) / w)),
    y: Math.max(-0.2, Math.min(1.2, (clientY - rect.top) / h)),
  };
}

function drawCourtBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(21, 128, 61, 0.65)";
  ctx.fillRect(0, 0, w, h);

  const pad = w * 0.05;
  const courtW = w - pad * 2;
  const courtH = h - pad * 2;
  const x0 = pad;
  const y0 = pad;
  const alley = courtW * (1.37 / 10.97);
  const svc = courtH * (6.4 / 23.77);

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = Math.max(1, w * 0.012);
  ctx.strokeRect(x0, y0, courtW, courtH);
  ctx.beginPath();
  ctx.moveTo(x0, y0 + courtH / 2);
  ctx.lineTo(x0 + courtW, y0 + courtH / 2);
  ctx.moveTo(x0 + alley, y0);
  ctx.lineTo(x0 + alley, y0 + courtH);
  ctx.moveTo(x0 + courtW - alley, y0);
  ctx.lineTo(x0 + courtW - alley, y0 + courtH);
  ctx.moveTo(x0 + alley, y0 + courtH / 2 + svc);
  ctx.lineTo(x0 + courtW - alley, y0 + courtH / 2 + svc);
  ctx.moveTo(x0 + alley, y0 + courtH / 2 - svc);
  ctx.lineTo(x0 + courtW - alley, y0 + courtH / 2 - svc);
  ctx.moveTo(x0 + courtW / 2, y0 + courtH / 2 - svc);
  ctx.lineTo(x0 + courtW / 2, y0 + courtH / 2 + svc);
  ctx.stroke();
}

function drawTrajectory(
  ctx: CanvasRenderingContext2D,
  points: StrokePoint[],
  w: number,
  h: number,
) {
  if (points.length < 1) return;
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = Math.max(2.5, w * 0.025);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0].x * w, points[0].y * h);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x * w, points[i].y * h);
  }
  ctx.stroke();
}

function TennisCourtCanvasInner({
  committedPoints,
  onStrokeEnd,
  windDir,
  onWindChange,
}: TennisCourtCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const strokeRef = useRef<HTMLCanvasElement>(null);
  const livePointsRef = useRef<StrokePoint[]>([]);
  const isDrawingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });

  const paintStroke = useCallback(() => {
    const canvas = strokeRef.current;
    const { w, h } = sizeRef.current;
    if (!canvas || w === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const points =
      livePointsRef.current.length > 0
        ? livePointsRef.current
        : committedPoints;
    drawTrajectory(ctx, points, w, h);
  }, [committedPoints]);

  const schedulePaint = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      paintStroke();
    });
  }, [paintStroke]);

  const resizeCanvases = useCallback(() => {
    const wrap = wrapRef.current;
    const base = baseRef.current;
    const stroke = strokeRef.current;
    if (!wrap || !base || !stroke) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = wrap.getBoundingClientRect();
    const w = Math.floor(rect.width);
    const h = Math.floor(rect.height);
    if (w === 0 || h === 0) return;
    sizeRef.current = { w, h };

    for (const c of [base, stroke]) {
      c.width = Math.floor(w * dpr);
      c.height = Math.floor(h * dpr);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      const ctx = c.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const bctx = base.getContext("2d");
    if (bctx) drawCourtBase(bctx, w, h);
    paintStroke();
  }, [paintStroke]);

  useEffect(() => {
    resizeCanvases();
    const ro = new ResizeObserver(resizeCanvases);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [resizeCanvases]);

  useEffect(() => {
    if (!isDrawingRef.current) paintStroke();
  }, [committedPoints, paintStroke]);

  const addPoint = (pt: StrokePoint) => {
    const pts = livePointsRef.current;
    if (pts.length > 0) {
      const last = pts[pts.length - 1];
      const dx = pt.x - last.x;
      const dy = pt.y - last.y;
      if (dx * dx + dy * dy < MIN_POINT_DIST_SQ) return;
    }
    livePointsRef.current = [...pts, pt];
    schedulePaint();
  };

  const rotateWind = () => {
    const idx = WIND_DIRECTIONS.indexOf(windDir);
    onWindChange(WIND_DIRECTIONS[(idx + 1) % WIND_DIRECTIONS.length]);
  };

  return (
    <div className="flex gap-3 px-2">
      <div className="flex flex-col items-center gap-1 pt-2">
        <span className="text-[8px] font-bold text-app-text-muted">WIND</span>
        <button
          type="button"
          onClick={rotateWind}
          className="flex h-14 w-11 flex-col items-center justify-center rounded-lg bg-white/10 text-lg active:scale-95"
        >
          <span>{windDir}</span>
        </button>
        <span className="max-w-[3rem] text-center text-[8px] text-app-text-muted">
          {WIND_DESCRIPTIONS[windDir]}
        </span>
      </div>
      <div
        ref={wrapRef}
        className="court-canvas-wrap relative h-[220px] flex-1 overflow-hidden rounded-lg"
      >
        <canvas ref={baseRef} className="court-canvas-base absolute inset-0" />
        <canvas
          ref={strokeRef}
          className="court-canvas-stroke absolute inset-0 touch-none select-none"
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            isDrawingRef.current = true;
            const rect = e.currentTarget.getBoundingClientRect();
            livePointsRef.current = [
              normalizedPoint(e.clientX, e.clientY, rect),
            ];
            schedulePaint();
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            e.preventDefault();
            const rect = e.currentTarget.getBoundingClientRect();
            addPoint(normalizedPoint(e.clientX, e.clientY, rect));
          }}
          onPointerUp={(e) => {
            if (!isDrawingRef.current) return;
            isDrawingRef.current = false;
            e.currentTarget.releasePointerCapture(e.pointerId);
            const final = [...livePointsRef.current];
            livePointsRef.current = [];
            onStrokeEnd(final);
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            livePointsRef.current = [];
            schedulePaint();
          }}
        />
      </div>
    </div>
  );
}

export const TennisCourtCanvas = memo(TennisCourtCanvasInner);
