// src/rendering/lab-views-renderer.ts

export interface LineSeriesSpec {
  label: string;
  x: number[] | Float64Array;
  y: number[] | Float64Array;
  color: string;
  dashed?: boolean;
}

export interface MultiCurveChartOptions {
  xLabel: string;
  yLabel: string;
  yMin?: number;
  yMax?: number;
  xMin?: number;
  xMax?: number;
  logY?: boolean;
  zeroLine?: boolean;
}

function setupHiDpi(canvas: HTMLCanvasElement, width: number, height: number) {
  const safeW = Math.max(120, Math.floor(width));
  const safeH = Math.max(120, Math.floor(height));
  const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
  if (canvas.width !== safeW * dpr || canvas.height !== safeH * dpr) {
    canvas.width = safeW * dpr;
    canvas.height = safeH * dpr;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = 'oklch(13% 0.02 240)';
  ctx.fillRect(0, 0, safeW, safeH);
  return { ctx, w: safeW, h: safeH };
}

export function drawMultiCurveChart(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  seriesList: LineSeriesSpec[],
  options: MultiCurveChartOptions
): void {
  const setup = setupHiDpi(canvas, width, height);
  if (!setup) return;
  const { ctx, w, h } = setup;

  const margin = { top: 26, right: 20, bottom: 40, left: 56 };
  const plotW = w - margin.left - margin.right;
  const plotH = h - margin.top - margin.bottom;
  if (plotW <= 10 || plotH <= 10 || seriesList.length === 0) return;

  let xMin = options.xMin ?? Infinity;
  let xMax = options.xMax ?? -Infinity;
  let yMin = options.yMin ?? Infinity;
  let yMax = options.yMax ?? -Infinity;

  for (const s of seriesList) {
    for (let i = 0; i < s.x.length; i++) {
      const xv = s.x[i];
      const yv = options.logY ? Math.log10(Math.max(1e-7, s.y[i])) : s.y[i];
      if (options.xMin === undefined) xMin = Math.min(xMin, xv);
      if (options.xMax === undefined) xMax = Math.max(xMax, xv);
      if (options.yMin === undefined) yMin = Math.min(yMin, yv);
      if (options.yMax === undefined) yMax = Math.max(yMax, yv);
    }
  }
  if (options.logY && options.yMin !== undefined) yMin = Math.log10(Math.max(1e-7, options.yMin));
  if (options.logY && options.yMax !== undefined) yMax = Math.log10(Math.max(1e-7, options.yMax));

  if (!Number.isFinite(xMin) || xMin === xMax) {
    xMin = 0;
    xMax = 1;
  }
  if (!Number.isFinite(yMin) || yMin === yMax) {
    yMin -= 1;
    yMax += 1;
  } else {
    const pad = (yMax - yMin) * 0.08;
    if (options.yMin === undefined) yMin -= pad;
    if (options.yMax === undefined) yMax += pad;
  }

  const toX = (xv: number) => margin.left + ((xv - xMin) / (xMax - xMin)) * plotW;
  const toY = (yv: number) => {
    const val = options.logY ? Math.log10(Math.max(1e-7, yv)) : yv;
    return margin.top + ((yMax - val) / (yMax - yMin)) * plotH;
  };

  // Grid
  ctx.strokeStyle = 'oklch(24% 0.02 240)';
  ctx.lineWidth = 1;
  ctx.fillStyle = 'oklch(75% 0.02 240)';
  ctx.font = '11px JetBrains Mono, monospace';

  const yTicks = 5;
  ctx.textAlign = 'right';
  for (let i = 0; i <= yTicks; i++) {
    const v = yMin + (i / yTicks) * (yMax - yMin);
    const py = margin.top + ((yMax - v) / (yMax - yMin)) * plotH;
    ctx.beginPath();
    ctx.moveTo(margin.left, py);
    ctx.lineTo(margin.left + plotW, py);
    ctx.stroke();
    const label = options.logY ? `10^${v.toFixed(1)}` : v.toFixed(Math.abs(v) < 10 ? 2 : 1);
    ctx.fillText(label, margin.left - 6, py + 4);
  }

  const xTicks = 5;
  ctx.textAlign = 'center';
  for (let i = 0; i <= xTicks; i++) {
    const v = xMin + (i / xTicks) * (xMax - xMin);
    const px = toX(v);
    ctx.beginPath();
    ctx.moveTo(px, margin.top);
    ctx.lineTo(px, margin.top + plotH);
    ctx.stroke();
    ctx.fillText(v.toFixed(Math.abs(xMax - xMin) <= 5 ? 2 : 1), px, margin.top + plotH + 16);
  }

  if (options.zeroLine && !options.logY && yMin < 0 && yMax > 0) {
    const zy = toY(0);
    ctx.strokeStyle = 'oklch(42% 0.03 240)';
    ctx.beginPath();
    ctx.moveTo(margin.left, zy);
    ctx.lineTo(margin.left + plotW, zy);
    ctx.stroke();
  }

  // Axis labels
  ctx.fillStyle = 'oklch(82% 0.02 240)';
  ctx.font = '11px Inter, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(options.xLabel, margin.left + plotW / 2, h - 6);
  ctx.textAlign = 'left';
  ctx.fillText(options.yLabel, margin.left, 15);

  // Series
  for (const s of seriesList) {
    if (s.x.length < 2) continue;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2;
    ctx.setLineDash(s.dashed ? [5, 5] : []);
    ctx.beginPath();
    for (let i = 0; i < s.x.length; i++) {
      const px = toX(s.x[i]);
      const py = toY(s.y[i]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Legend top-right
  let ly = margin.top + 10;
  ctx.font = '11px Inter, system-ui';
  for (const s of seriesList) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(s.dashed ? [4, 4] : []);
    ctx.beginPath();
    ctx.moveTo(margin.left + plotW - 145, ly);
    ctx.lineTo(margin.left + plotW - 125, ly);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'oklch(88% 0.02 240)';
    ctx.textAlign = 'left';
    ctx.fillText(s.label, margin.left + plotW - 118, ly + 4);
    ly += 16;
  }
}

export function drawEyeDiagram(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  traces: Float64Array[],
  eyeOpening: number
): void {
  const setup = setupHiDpi(canvas, width, height);
  if (!setup) return;
  const { ctx, w, h } = setup;

  const margin = { top: 26, right: 20, bottom: 34, left: 48 };
  const plotW = w - margin.left - margin.right;
  const plotH = h - margin.top - margin.bottom;
  if (plotW <= 10 || plotH <= 10) return;

  const yMax = 2.2;
  const yMin = -2.2;

  ctx.strokeStyle = 'oklch(24% 0.02 240)';
  ctx.lineWidth = 1;
  for (let g = -2; g <= 2; g++) {
    const py = margin.top + ((yMax - g) / (yMax - yMin)) * plotH;
    ctx.beginPath();
    ctx.moveTo(margin.left, py);
    ctx.lineTo(margin.left + plotW, py);
    ctx.stroke();
    ctx.fillStyle = 'oklch(70% 0.02 240)';
    ctx.font = '11px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(g.toFixed(0), margin.left - 6, py + 4);
  }

  // Optimal sampling instant t = T (center of 2T eye window)
  const centerX = margin.left + plotW * 0.5;
  ctx.strokeStyle = 'oklch(84% 0.14 80 / 0.65)';
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(centerX, margin.top);
  ctx.lineTo(centerX, margin.top + plotH);
  ctx.stroke();
  ctx.setLineDash([]);

  // Phosphor-style overlapping eye traces
  ctx.strokeStyle = 'oklch(74% 0.18 190 / 0.36)';
  ctx.lineWidth = 1.6;
  for (const trace of traces) {
    if (trace.length < 2) continue;
    ctx.beginPath();
    for (let i = 0; i < trace.length; i++) {
      const px = margin.left + (i / (trace.length - 1)) * plotW;
      const py = margin.top + ((yMax - trace[i]) / (yMax - yMin)) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.fillStyle = 'oklch(88% 0.12 80)';
  ctx.font = '12px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText(`Optimal Sampling t = T | Eye Opening: ${eyeOpening.toFixed(2)}`, margin.left + 8, 16);
}

/**
 * Interactive Viterbi 4-State Convolutional Trellis Diagram (Proakis Ch. 8)
 */
export function drawTrellisDiagram(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  infoBits: number[],
  survivorStates: number[]
): void {
  const setup = setupHiDpi(canvas, width, height);
  if (!setup) return;
  const { ctx, w, h } = setup;

  const numStates = 4; // K = 3 => 2^(K-1) = 4 states
  const steps = Math.max(4, infoBits.length);
  const margin = { top: 28, right: 32, bottom: 28, left: 64 };
  const plotW = w - margin.left - margin.right;
  const plotH = h - margin.top - margin.bottom;

  const stateLabels = ['00', '01', '10', '11'];
  const getX = (t: number) => margin.left + (t / steps) * plotW;
  const getY = (s: number) => margin.top + (s / (numStates - 1)) * plotH;

  // Draw all possible trellis transitions
  for (let t = 0; t < steps; t++) {
    for (let s = 0; s < numStates; s++) {
      for (const bit of [0, 1]) {
        const nextS = ((bit << 1) | (s >> 1)) & 3;
        ctx.strokeStyle = bit === 0 ? 'oklch(45% 0.08 200 / 0.35)' : 'oklch(55% 0.10 70 / 0.35)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash(bit === 1 ? [4, 4] : []);
        ctx.beginPath();
        ctx.moveTo(getX(t), getY(s));
        ctx.lineTo(getX(t + 1), getY(nextS));
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);

  // Highlight survivor path
  if (survivorStates.length > 1) {
    ctx.strokeStyle = 'oklch(74% 0.18 145)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let t = 0; t < survivorStates.length && t <= steps; t++) {
      const px = getX(t);
      const py = getY(survivorStates[t]);
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // State nodes & labels
  ctx.font = '11px JetBrains Mono, monospace';
  for (let s = 0; s < numStates; s++) {
    ctx.fillStyle = 'oklch(82% 0.02 240)';
    ctx.textAlign = 'right';
    ctx.fillText(`S=${stateLabels[s]}`, margin.left - 12, getY(s) + 4);
    for (let t = 0; t <= steps; t++) {
      const isOnPath = survivorStates[t] === s;
      ctx.fillStyle = isOnPath ? 'oklch(74% 0.18 145)' : 'oklch(34% 0.03 240)';
      ctx.beginPath();
      ctx.arc(getX(t), getY(s), isOnPath ? 5.5 : 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  ctx.fillStyle = 'oklch(88% 0.02 240)';
  ctx.textAlign = 'left';
  ctx.fillText('Solid: input=0 | Dashed: input=1 | Green: Viterbi Survivor Path', margin.left, 16);
}
