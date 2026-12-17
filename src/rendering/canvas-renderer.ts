// src/rendering/canvas-renderer.ts
import { BerPoint, ConstellationPoint, DiagramRenderer } from '../core/types';

export interface ConstellationDrawOptions {
  idealPoints?: Float64Array;
  showDecisionBoundaries?: boolean;
  showGrayLabels?: boolean;
}

export class CanvasRenderer implements DiagramRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private dpr: number = 1;
  private cachedBerPoints: BerPoint[] = [];
  private cachedConstellation: ConstellationPoint[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Unable to obtain 2D canvas context');
    }
    this.ctx = context;
    this.width = canvas.width || 600;
    this.height = canvas.height || 400;
  }

  clear(): void {
    this.ctx.save();
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.fillStyle = 'oklch(13% 0.02 240)';
    this.ctx.fillRect(0, 0, this.width, this.height);
    this.ctx.restore();
  }

  resize(width: number, height: number): void {
    const safeW = Math.max(100, Math.floor(width));
    const safeH = Math.max(100, Math.floor(height));
    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1;
    this.dpr = dpr;
    this.width = safeW;
    this.height = safeH;
    this.canvas.width = safeW * dpr;
    this.canvas.height = safeH * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.clear();
    if (this.cachedConstellation.length > 0) {
      this.drawConstellation(this.cachedConstellation);
    } else if (this.cachedBerPoints.length > 0) {
      this.drawBerCurve(this.cachedBerPoints);
    }
  }

  drawConstellation(
    points: ConstellationPoint[],
    options?: ConstellationDrawOptions
  ): void {
    this.cachedConstellation = points;
    this.clear();

    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const cx = this.width / 2;
    const cy = this.height / 2;
    const scale = Math.min(this.width, this.height) / 3.4;

    // Grid lines and axes
    ctx.strokeStyle = 'oklch(25% 0.02 240)';
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(this.width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, this.height);
    ctx.stroke();

    // Unit circle & sqrt(2) reference
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, 2 * Math.PI);
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, scale * Math.SQRT2, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);

    // Optional ML decision boundaries (for PAM/QAM grid)
    if (options?.showDecisionBoundaries && options.idealPoints) {
      const M = options.idealPoints.length / 2;
      ctx.strokeStyle = 'oklch(45% 0.08 200 / 0.45)';
      ctx.setLineDash([5, 5]);
      if (M === 4) {
        // Already aligned with I=0, Q=0 axes
      } else if (M === 16 || M === 64) {
        const gridN = M === 16 ? 4 : 8;
        const norm = M === 16 ? Math.sqrt(10) : Math.sqrt(42);
        for (let k = -(gridN - 2); k <= gridN - 2; k += 2) {
          const offset = (k / norm) * scale;
          ctx.beginPath();
          ctx.moveTo(cx + offset, 0);
          ctx.lineTo(cx + offset, this.height);
          ctx.moveTo(0, cy - offset);
          ctx.lineTo(this.width, cy - offset);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
    }

    // Correct symbols
    ctx.fillStyle = 'oklch(72% 0.16 145)';
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (p.correct) {
        const x = cx + p.iComponent * scale;
        const y = cy - p.qComponent * scale;
        ctx.moveTo(x + 2.8, y);
        ctx.arc(x, y, 2.8, 0, 2 * Math.PI);
      }
    }
    ctx.fill();

    // Error symbols
    ctx.fillStyle = 'oklch(68% 0.22 25)';
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (!p.correct) {
        const x = cx + p.iComponent * scale;
        const y = cy - p.qComponent * scale;
        ctx.moveTo(x + 3.8, y);
        ctx.arc(x, y, 3.8, 0, 2 * Math.PI);
      }
    }
    ctx.fill();

    // Ideal reference constellation markers & optional Gray code labels
    if (options?.idealPoints) {
      const M = options.idealPoints.length / 2;
      const bits = Math.round(Math.log2(M));
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      for (let m = 0; m < M; m++) {
        const ix = cx + options.idealPoints[m * 2] * scale;
        const iy = cy - options.idealPoints[m * 2 + 1] * scale;
        ctx.strokeStyle = 'oklch(88% 0.14 80)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ix, iy, 5.5, 0, 2 * Math.PI);
        ctx.stroke();

        if (options.showGrayLabels && M <= 16) {
          const label = m.toString(2).padStart(bits, '0');
          ctx.fillStyle = 'oklch(92% 0.08 80)';
          ctx.fillText(label, ix, iy - 9);
        }
      }
    }

    // Labels
    ctx.fillStyle = 'oklch(82% 0.02 240)';
    ctx.font = '12px Inter, system-ui';
    ctx.textAlign = 'right';
    ctx.fillText('In-phase (I)', this.width - 12, cy - 8);
    ctx.textAlign = 'left';
    ctx.fillText('Quadrature (Q)', cx + 8, 18);

    ctx.restore();
  }

  drawBerCurve(points: BerPoint[]): void {
    this.cachedBerPoints = points;
    this.clear();

    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const margin = { top: 28, right: 24, bottom: 44, left: 62 };
    const plotW = this.width - margin.left - margin.right;
    const plotH = this.height - margin.top - margin.bottom;

    if (plotW <= 0 || plotH <= 0) {
      ctx.restore();
      return;
    }

    let minSnr = 0;
    let maxSnr = 12;
    if (points.length > 0) {
      minSnr = points[0].snrDb;
      maxSnr = points[points.length - 1].snrDb;
      if (minSnr === maxSnr) maxSnr = minSnr + 5;
    }

    const logMin = -6;
    const logMax = 0;

    const toX = (snr: number) =>
      margin.left + ((snr - minSnr) / (maxSnr - minSnr)) * plotW;

    const toY = (ber: number) => {
      const safeBer = Math.max(1e-6, Math.min(1, ber));
      const logBer = Math.log10(safeBer);
      return margin.top + ((logMax - logBer) / (logMax - logMin)) * plotH;
    };

    ctx.strokeStyle = 'oklch(24% 0.02 240)';
    ctx.lineWidth = 1;
    ctx.fillStyle = 'oklch(78% 0.02 240)';
    ctx.font = '12px JetBrains Mono, monospace';
    ctx.textAlign = 'right';

    for (let exp = 0; exp >= -6; exp--) {
      const y = margin.top + ((logMax - exp) / (logMax - logMin)) * plotH;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + plotW, y);
      ctx.stroke();
      ctx.fillText(`10^${exp}`, margin.left - 8, y + 4);
    }

    ctx.textAlign = 'center';
    const snrStep = Math.max(1, Math.round((maxSnr - minSnr) / 6));
    for (let s = minSnr; s <= maxSnr; s += snrStep) {
      const x = toX(s);
      ctx.beginPath();
      ctx.moveTo(x, margin.top);
      ctx.lineTo(x, margin.top + plotH);
      ctx.stroke();
      ctx.fillText(`${s} dB`, x, margin.top + plotH + 18);
    }

    ctx.fillStyle = 'oklch(82% 0.02 240)';
    ctx.fillText('SNR (Eb/N0)', margin.left + plotW / 2, this.height - 8);

    if (points.length < 2) {
      ctx.restore();
      return;
    }

    // Theoretical BER
    ctx.strokeStyle = 'oklch(75% 0.18 30)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const x = toX(points[i].snrDb);
      const y = toY(points[i].berTheoretical);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Simulated BER
    ctx.strokeStyle = 'oklch(75% 0.18 200)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const x = toX(points[i].snrDb);
      const y = toY(points[i].berSimulated);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = 'oklch(75% 0.18 200)';
    for (let i = 0; i < points.length; i++) {
      const x = toX(points[i].snrDb);
      const y = toY(points[i].berSimulated);
      ctx.beginPath();
      ctx.arc(x, y, 3.8, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.font = '12px Inter, system-ui';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'oklch(75% 0.18 200)';
    ctx.fillRect(margin.left + 12, margin.top + 12, 14, 3);
    ctx.fillStyle = 'oklch(86% 0.02 240)';
    ctx.fillText('Simulated BER', margin.left + 32, margin.top + 17);

    ctx.strokeStyle = 'oklch(75% 0.18 30)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(margin.left + 12, margin.top + 32);
    ctx.lineTo(margin.left + 26, margin.top + 32);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText('Theoretical (Proakis)', margin.left + 32, margin.top + 36);

    ctx.restore();
  }
}
