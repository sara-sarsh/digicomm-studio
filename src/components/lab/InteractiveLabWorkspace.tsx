// src/components/lab/InteractiveLabWorkspace.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChapterModule } from '../../curriculum/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { ModulationType, SimConfig } from '../../core/types';
import { useWorkerSimulation } from '../../hooks/useWorkerSimulation';
import { generateChapterPythonCode } from '../../export/python-exporter';
import { ControlPanel } from '../ControlPanel';
import { BerChart } from '../BerChart';
import { ConstellationDiagram } from '../ConstellationDiagram';
import { CanvasRenderer } from '../../rendering/canvas-renderer';
import {
  drawEyeDiagram,
  drawMultiCurveChart,
  drawTrellisDiagram,
} from '../../rendering/lab-views-renderer';
import { getConstellationPoints } from '../../core/modulation';
import { compareTailBounds, computeMatchedFilterResponse } from '../../core/signal-space';
import { computeModulationPsd } from '../../core/cpm-spectrum';
import { simulatePhaseLockLoop } from '../../core/synchronization';
import {
  computeBscCapacity,
  computeFadingCapacityAndOutage,
  computeShannonTradeoff,
} from '../../core/information-theory';
import { generateEyeDiagram, simulateLmsEqualizer } from '../../core/equalizer';
import { generateMSequence, simulateDsssJammer } from '../../core/spread-spectrum';
import { computeAlohaThroughput, simulateCdmaNearFar } from '../../core/multiuser';
import { theoreticalBer } from '../../core/ber-math';
import { theoreticalBerRayleigh, theoreticalBerRician } from '../../core/fading-channel';
import { theoreticalBerAlamouti } from '../../core/mimo';
import { Xoshiro128Plus } from '../../core/prng';
import { hammingEncode74, hammingDecode74 } from '../../core/channel-coding';
import { ofdmModulate, ofdmDemodulate, computePapr } from '../../core/ofdm';

interface InteractiveLabWorkspaceProps {
  chapter: ChapterModule;
  params: Record<string, number | string | boolean>;
  onChangeParam: (key: string, value: number | string | boolean) => void;
  onNotify: (msg: string) => void;
}

export const InteractiveLabWorkspace: React.FC<InteractiveLabWorkspaceProps> = ({
  chapter,
  params,
  onChangeParam,
  onNotify,
}) => {
  const { t } = useLanguage();
  const [labTab, setLabTab] = useState<'realtime' | 'montecarlo'>('realtime');
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mainBoxRef = useRef<HTMLDivElement | null>(null);
  const secondaryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const secondaryBoxRef = useRef<HTMLDivElement | null>(null);

  const [mcConfig, setMcConfig] = useState<SimConfig>({
    simType: chapter.monteCarloSimType || 'awgn',
    modulation: ModulationType.QPSK,
    snrMin: 0,
    snrMax: 12,
    snrStep: 1,
    symbolCount: 50000,
    ofdmSubcarriers: 64,
    ofdmCpLength: 16,
    ricianKFactor: 2,
    codingType: chapter.chapterNumber === 8 ? 'conv12k3' : 'hamming74',
    mimoConfig: '2x1-alamouti',
  });

  useEffect(() => {
    setLabTab('realtime');
    if (chapter.monteCarloSimType) {
      setMcConfig((prev) => ({
        ...prev,
        simType: chapter.monteCarloSimType,
        codingType: chapter.chapterNumber === 8 ? 'conv12k3' : 'hamming74',
      }));
    }
  }, [chapter.id, chapter.chapterNumber, chapter.monteCarloSimType]);

  const { start, stop, progress, result, isRunning, error } = useWorkerSimulation();

  // Compute live summary metrics & render real-time 60 FPS chapter canvases
  const summaryStats = useMemo(() => {
    const snrDb = Number(params.snrDb ?? 10);
    switch (chapter.chapterNumber) {
      case 1: {
        const bw = Number(params.bandwidthKhz ?? 50);
        const snrLin = Math.pow(10, snrDb / 10);
        const cap = bw * Math.log2(1 + snrLin);
        return [
          { label: { fa: 'ظرفیت شانون (C)', en: 'Shannon Capacity' }, value: `${cap.toFixed(1)} kbps` },
          { label: { fa: 'راندمان طیفی', en: 'Spectral Eff.' }, value: `${Math.log2(1 + snrLin).toFixed(2)} bps/Hz` },
        ];
      }
      case 6: {
        const p = Number(params.bscP ?? 0.08);
        return [
          { label: { fa: 'ظرفیت BSC', en: 'BSC Capacity' }, value: `${computeBscCapacity(p).toFixed(3)} bits` },
          { label: { fa: 'حد بنیادی شانون', en: 'Shannon Limit' }, value: '-1.59 dB' },
        ];
      }
      case 7: {
        const msg = [
          params.b0 ? 1 : 0,
          params.b1 ? 1 : 0,
          params.b2 ? 1 : 0,
          params.b3 ? 1 : 0,
        ];
        const cw = Array.from(hammingEncode74(new Uint8Array(msg)));
        const errPos = Number(params.errorBit ?? 0);
        const rx = [...cw];
        if (errPos >= 1 && errPos <= 7) rx[errPos - 1] ^= 1;
        const dec = Array.from(hammingDecode74(new Uint8Array(rx)));
        return [
          { label: { fa: 'کدواژه ارسالی', en: 'Tx Codeword' }, value: cw.join('') },
          { label: { fa: 'پیام بازیابی‌شده', en: 'Decoded' }, value: dec.join('') },
        ];
      }
      case 9: {
        const rolloff = Number(params.rolloff ?? 0.35);
        const isi = Number(params.isiStrength ?? 0);
        const eye = generateEyeDiagram(rolloff, snrDb, isi, 28, 20);
        return [
          { label: { fa: 'پهنای باند مازاد', en: 'Excess BW' }, value: `${Math.round(rolloff * 100)}%` },
          { label: { fa: 'بازشدگی چشم', en: 'Eye Opening' }, value: eye.eyeOpening.toFixed(2) },
        ];
      }
      case 11: {
        const N = Number(params.numSubcarriers ?? 32);
        const Ncp = Number(params.cpLength ?? 8);
        const L = Number(params.channelTaps ?? 5);
        const syms = new Float64Array(N * 2);
        const qpsk = getConstellationPoints(ModulationType.QPSK);
        for (let i = 0; i < N; i++) {
          syms[i * 2] = qpsk[(i % 4) * 2];
          syms[i * 2 + 1] = qpsk[(i % 4) * 2 + 1];
        }
        const papr = computePapr(ofdmModulate(syms, N, Ncp));
        return [
          { label: { fa: 'وضعیت پیشوند چرخه‌ای', en: 'CP Status' }, value: Ncp >= L - 1 ? 'Zero-ISI ✓' : 'ICI Distortion ⚠' },
          { label: { fa: 'نسبت PAPR نمونه', en: 'Sample PAPR' }, value: `${papr.toFixed(2)} dB` },
        ];
      }
      case 12: {
        const deg = Number(params.pnDegree ?? 4) as 3 | 4 | 5 | 6;
        const js = Number(params.jammerDb ?? 8);
        const dsss = simulateDsssJammer(deg, js);
        return [
          { label: { fa: 'بهره پردازش Gp', en: 'Processing Gain' }, value: `${dsss.processingGainDb.toFixed(1)} dB` },
          { label: { fa: 'نسبت SNIR خروجی', en: 'Output SNIR' }, value: `${dsss.snirDb.toFixed(1)} dB` },
        ];
      }
      default:
        return [
          { label: { fa: 'فصل مرجع', en: 'Proakis Ref' }, value: `Ch. ${chapter.chapterNumber}` },
        ];
    }
  }, [chapter.chapterNumber, params]);

  // Draw live canvases when in realtime mode
  useEffect(() => {
    if (labTab !== 'realtime') return;
    const c1 = mainCanvasRef.current;
    const b1 = mainBoxRef.current;
    if (!c1 || !b1) return;

    const w1 = Math.max(300, b1.getBoundingClientRect().width);
    const h1 = 310;
    const snrDb = Number(params.snrDb ?? 10);

    switch (chapter.labMode) {
      case 'ch01-system-chain': {
        const snrs = Array.from({ length: 17 }, (_, i) => i);
        const berBpsk = snrs.map((s) => theoreticalBer(s, ModulationType.BPSK));
        const ber16 = snrs.map((s) => theoreticalBer(s, ModulationType.QAM16));
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'BPSK / QPSK', x: snrs, y: berBpsk, color: 'oklch(72% 0.18 200)' },
            { label: '16-QAM', x: snrs, y: ber16, color: 'oklch(76% 0.16 70)', dashed: true },
          ],
          { xLabel: 'Eb/N0 (dB)', yLabel: 'BER', logY: true, yMin: 1e-6, yMax: 1 }
        );
        break;
      }

      case 'ch02-signal-space': {
        const xMax = Number(params.tailXMax ?? 4.5);
        const logY = Boolean(params.logScale ?? true);
        const bounds = compareTailBounds(xMax, 60);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'Exact Q(x)', x: bounds.x, y: bounds.qExact, color: 'oklch(72% 0.18 200)' },
            { label: 'Chernoff exp(-x²/2)', x: bounds.x, y: bounds.chernoff, color: 'oklch(76% 0.16 70)', dashed: true },
          ],
          { xLabel: 'x', yLabel: 'Tail Probability', logY, yMin: logY ? 1e-6 : 0, yMax: 1 }
        );
        break;
      }

      case 'ch03-modulation-psd': {
        const modType = Number(params.modulation ?? 2) as ModulationType;
        const rolloff = Number(params.rolloff ?? 0.35);
        const ideal = getConstellationPoints(modType);
        const M = ideal.length / 2;
        const k = Math.log2(M);
        const prng = new Xoshiro128Plus(0x11223344);
        const sigma = Math.sqrt(1 / (2 * k * Math.pow(10, snrDb / 10)));
        const pts = [];
        for (let i = 0; i < 400; i++) {
          const idx = (prng.nextInt() >>> 0) % M;
          const u1 = Math.max(1e-12, prng.next());
          const u2 = prng.next();
          const px = ideal[idx * 2] + Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
          const py = ideal[idx * 2 + 1] + Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2) * sigma;
          let best = 0;
          let bestD = Infinity;
          for (let m = 0; m < M; m++) {
            const d = (px - ideal[m * 2]) ** 2 + (py - ideal[m * 2 + 1]) ** 2;
            if (d < bestD) { bestD = d; best = m; }
          }
          pts.push({ iComponent: px, qComponent: py, correct: best === idx });
        }
        const renderer = new CanvasRenderer(c1);
        renderer.resize(w1, h1);
        renderer.drawConstellation(pts, {
          idealPoints: ideal,
          showDecisionBoundaries: true,
          showGrayLabels: true,
        });

        if (secondaryCanvasRef.current && secondaryBoxRef.current) {
          const w2 = Math.max(300, secondaryBoxRef.current.getBoundingClientRect().width);
          const psd = computeModulationPsd(rolloff, 100, 2.8);
          drawMultiCurveChart(
            secondaryCanvasRef.current,
            w2,
            220,
            [
              { label: 'BPSK (Rect)', x: psd.freqNormalized, y: psd.bpskDb, color: 'oklch(68% 0.16 25)', dashed: true },
              { label: 'MSK (Cont. Phase)', x: psd.freqNormalized, y: psd.mskDb, color: 'oklch(72% 0.18 200)' },
              { label: `RC QPSK (α=${rolloff.toFixed(2)})`, x: psd.freqNormalized, y: psd.rcDb, color: 'oklch(72% 0.18 145)' },
            ],
            { xLabel: 'Normalized Frequency f·Tb', yLabel: 'PSD (dB)', yMin: -60, yMax: 5 }
          );
        }
        break;
      }

      case 'ch04-awgn-matched': {
        const pulse = String(params.pulseShape ?? 'halfsine') as 'rect' | 'halfsine' | 'rrc';
        const mf = computeMatchedFilterResponse(pulse, snrDb, 32);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'Clean Matched Filter y(t)', x: mf.tNormalized, y: mf.mfClean, color: 'oklch(72% 0.18 200)' },
            { label: 'Noisy Output y(t)+n(t)', x: mf.tNormalized, y: mf.mfNoisy, color: 'oklch(76% 0.16 70)', dashed: true },
          ],
          { xLabel: 'Normalized Time (t / T)', yLabel: 'Amplitude', zeroLine: true }
        );
        break;
      }

      case 'ch05-synchronization': {
        const phaseOffset = Number(params.phaseOffsetDeg ?? 32);
        const freqOffset = Number(params.freqOffset ?? 0.005);
        const loopGain = Number(params.loopGain ?? 0.14);
        const pll = simulatePhaseLockLoop(phaseOffset, freqOffset, loopGain, snrDb, 160);
        const renderer = new CanvasRenderer(c1);
        renderer.resize(w1, h1);
        renderer.drawConstellation(pll.lockedConstellation, {
          idealPoints: getConstellationPoints(ModulationType.QPSK),
          showDecisionBoundaries: true,
        });

        if (secondaryCanvasRef.current && secondaryBoxRef.current) {
          const w2 = Math.max(300, secondaryBoxRef.current.getBoundingClientRect().width);
          drawMultiCurveChart(
            secondaryCanvasRef.current,
            w2,
            210,
            [{ label: 'Phase Error (deg)', x: pll.symbolIndices, y: pll.phaseErrorDeg, color: 'oklch(76% 0.16 70)' }],
            { xLabel: 'Symbol Index n', yLabel: 'Phase Error (°)', zeroLine: true }
          );
        }
        break;
      }

      case 'ch06-information-theory': {
        const sh = computeShannonTradeoff(80);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'Shannon Limit Bound', x: sh.ebNoDb, y: sh.spectralEfficiency, color: 'oklch(72% 0.18 145)' },
            { label: '-1.59 dB Asymptote', x: [-1.59, -1.59], y: [0, 10], color: 'oklch(68% 0.2 25)', dashed: true },
          ],
          { xLabel: 'Eb/N0 (dB)', yLabel: 'Spectral Efficiency R/W (bits/s/Hz)', xMin: -3, xMax: 25, yMin: 0, yMax: 10 }
        );
        break;
      }

      case 'ch07-linear-block': {
        const snrs = Array.from({ length: 13 }, (_, i) => i);
        const uncoded = snrs.map((s) => theoreticalBer(s, ModulationType.BPSK));
        const coded = snrs.map((s) => {
          const p = theoreticalBer(s + 10 * Math.log10(4 / 7), ModulationType.BPSK);
          return Math.min(0.5, 9 * p * p);
        });
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'Uncoded BPSK', x: snrs, y: uncoded, color: 'oklch(76% 0.16 70)', dashed: true },
            { label: 'Hamming(7,4) Hard Decision', x: snrs, y: coded, color: 'oklch(72% 0.18 200)' },
          ],
          { xLabel: 'Eb/N0 (dB)', yLabel: 'BER', logY: true, yMin: 1e-6, yMax: 1 }
        );
        break;
      }

      case 'ch08-trellis-viterbi': {
        const pat = String(params.inputPattern ?? '101100');
        const bits = pat.split('').map((c) => (c === '1' ? 1 : 0));
        const states = [0];
        let s = 0;
        for (const b of bits) {
          s = ((b << 1) | (s >> 1)) & 3;
          states.push(s);
        }
        drawTrellisDiagram(c1, w1, h1, bits, states);
        break;
      }

      case 'ch09-nyquist-eye': {
        const rolloff = Number(params.rolloff ?? 0.35);
        const isi = Number(params.isiStrength ?? 0);
        const eye = generateEyeDiagram(rolloff, snrDb, isi, 36, 20);
        drawEyeDiagram(c1, w1, h1, eye.traces, eye.eyeOpening);
        break;
      }

      case 'ch10-adaptive-eq': {
        const mu = Number(params.stepSize ?? 0.04);
        const sev = Number(params.channelSeverity ?? 0.45);
        const lms = simulateLmsEqualizer(mu, 9, sev, snrDb, 240);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [{ label: `LMS Learning Curve (μ=${mu.toFixed(3)})`, x: lms.iterations, y: lms.mseDb, color: 'oklch(72% 0.18 200)' }],
          { xLabel: 'Iteration n', yLabel: 'MSE (dB)', yMin: -28, yMax: 5 }
        );
        break;
      }

      case 'ch11-ofdm-waterfill': {
        const N = Number(params.numSubcarriers ?? 32);
        const Ncp = Number(params.cpLength ?? 8);
        const L = Number(params.channelTaps ?? 5);
        const qpsk = getConstellationPoints(ModulationType.QPSK);
        const txFreq = new Float64Array(N * 2);
        for (let i = 0; i < N; i++) {
          txFreq[i * 2] = qpsk[(i % 4) * 2];
          txFreq[i * 2 + 1] = qpsk[(i % 4) * 2 + 1];
        }
        const timeSig = ofdmModulate(txFreq, N, Ncp);
        // Simulate channel delay spread distortion when Ncp < L - 1
        const rxTime = new Float64Array(timeSig.length);
        const iciRatio = Ncp >= L - 1 ? 0 : Math.min(0.45, (L - 1 - Ncp) * 0.07);
        const prng = new Xoshiro128Plus(0x5151);
        const sigma = Math.sqrt(1 / (2 * Math.pow(10, snrDb / 10) * N));
        for (let i = 0; i < timeSig.length / 2; i++) {
          const u1 = Math.max(1e-12, prng.next());
          const u2 = prng.next();
          const nRe = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
          const nIm = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2) * sigma;
          const leak = i >= 1 ? timeSig[(i - 1) * 2] * iciRatio : 0;
          rxTime[i * 2] = timeSig[i * 2] + leak + nRe;
          rxTime[i * 2 + 1] = timeSig[i * 2 + 1] + nIm;
        }
        const rxFreq = ofdmDemodulate(rxTime, N, Ncp);
        const pts = [];
        for (let i = 0; i < N; i++) {
          const rx = rxFreq[i * 2];
          const ry = rxFreq[i * 2 + 1];
          const tx = txFreq[i * 2];
          const ty = txFreq[i * 2 + 1];
          pts.push({ iComponent: rx, qComponent: ry, correct: (rx * tx > 0) && (ry * ty > 0) });
        }
        const renderer = new CanvasRenderer(c1);
        renderer.resize(w1, h1);
        renderer.drawConstellation(pts, { idealPoints: qpsk, showDecisionBoundaries: true });
        break;
      }

      case 'ch12-spread-spectrum': {
        const deg = Number(params.pnDegree ?? 4) as 3 | 4 | 5 | 6;
        const mseq = generateMSequence(deg);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [{ label: `m-Sequence Autocorrelation (Lc=${mseq.length})`, x: mseq.lags, y: mseq.autocorrelation, color: 'oklch(72% 0.18 200)' }],
          { xLabel: 'Chip Lag k', yLabel: 'R[k]', zeroLine: true }
        );
        break;
      }

      case 'ch13-fading-diversity': {
        const kFac = Number(params.ricianK ?? 0);
        const divL = Number(params.diversityL ?? 2);
        const snrs = Array.from({ length: 21 }, (_, i) => i);
        const rayleigh1 = snrs.map((s) => theoreticalBerRayleigh(s));
        const ricianCurve = snrs.map((s) => theoreticalBerRician(s, kFac));
        const mrcCurve = snrs.map((s) => {
          const g = Math.pow(10, s / 10);
          const mu = Math.sqrt(g / (1 + g));
          let sum = 0;
          let comb = 1;
          for (let l = 0; l < divL; l++) {
            if (l > 0) comb = (comb * (divL - 1 + l)) / l;
            sum += comb * Math.pow((1 + mu) / 2, l);
          }
          return Math.max(1e-6, Math.pow((1 - mu) / 2, divL) * sum);
        });
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'Rayleigh L=1', x: snrs, y: rayleigh1, color: 'oklch(68% 0.2 25)', dashed: true },
            { label: `Rician K=${kFac}`, x: snrs, y: ricianCurve, color: 'oklch(76% 0.16 70)' },
            { label: `MRC Diversity L=${divL}`, x: snrs, y: mrcCurve, color: 'oklch(72% 0.18 145)' },
          ],
          { xLabel: 'Average Eb/N0 (dB)', yLabel: 'BER', logY: true, yMin: 1e-6, yMax: 1 }
        );
        break;
      }

      case 'ch14-fading-capacity': {
        const rate = Number(params.targetRate ?? 1.5);
        const fc = computeFadingCapacityAndOutage(rate, -5, 25, 61);
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: 'AWGN Capacity', x: fc.snrDb, y: fc.awgnCapacity, color: 'oklch(76% 0.16 70)', dashed: true },
            { label: 'Ergodic Rayleigh Cap.', x: fc.snrDb, y: fc.ergodicRayleighCapacity, color: 'oklch(72% 0.18 200)' },
            { label: `Outage Prob P_out(R=${rate})`, x: fc.snrDb, y: fc.outageProbability, color: 'oklch(68% 0.2 25)' },
          ],
          { xLabel: 'Average SNR (dB)', yLabel: 'Capacity (bps/Hz) / Outage Prob' }
        );
        break;
      }

      case 'ch15-mimo-svd': {
        const nAnt = Number(params.numAntennas ?? 3);
        const snrs = Array.from({ length: 26 }, (_, i) => i);
        const cap1x1 = snrs.map((s) => Math.log2(1 + Math.pow(10, s / 10)));
        const capNxN = snrs.map((s) => nAnt * Math.log2(1 + Math.pow(10, s / 10)));
        const berAlamouti = snrs.map((s) => theoreticalBerAlamouti(s));
        drawMultiCurveChart(
          c1,
          w1,
          h1,
          [
            { label: '1×1 SISO Capacity', x: snrs, y: cap1x1, color: 'oklch(76% 0.16 70)', dashed: true },
            { label: `${nAnt}×${nAnt} MIMO Capacity`, x: snrs, y: capNxN, color: 'oklch(72% 0.18 200)' },
          ],
          { xLabel: 'SNR ρ (dB)', yLabel: 'Ergodic Capacity (bits/s/Hz)' }
        );
        if (secondaryCanvasRef.current && secondaryBoxRef.current) {
          const w2 = Math.max(300, secondaryBoxRef.current.getBoundingClientRect().width);
          drawMultiCurveChart(
            secondaryCanvasRef.current,
            w2,
            210,
            [
              { label: '1×1 Rayleigh BER', x: snrs, y: snrs.map((s) => theoreticalBerRayleigh(s)), color: 'oklch(68% 0.2 25)', dashed: true },
              { label: '2×1 Alamouti STBC', x: snrs, y: berAlamouti, color: 'oklch(72% 0.18 145)' },
            ],
            { xLabel: 'Eb/N0 (dB)', yLabel: 'BER', logY: true, yMin: 1e-6, yMax: 1 }
          );
        }
        break;
      }

      case 'ch16-multiuser-mac': {
        const mode = String(params.viewMode ?? 'nearfar');
        if (mode === 'aloha') {
          const aloha = computeAlohaThroughput(3.0, 80);
          drawMultiCurveChart(
            c1,
            w1,
            h1,
            [
              { label: 'Slotted ALOHA (Max 1/e)', x: aloha.offeredLoadG, y: aloha.slottedAloha, color: 'oklch(72% 0.18 200)' },
              { label: 'Pure ALOHA (Max 1/2e)', x: aloha.offeredLoadG, y: aloha.pureAloha, color: 'oklch(76% 0.16 70)', dashed: true },
            ],
            { xLabel: 'Offered Traffic Load G', yLabel: 'Throughput S' }
          );
        } else {
          const rho = Number(params.crossCorr ?? 0.25);
          const cdma = simulateCdmaNearFar(rho, snrDb, 20, 41);
          drawMultiCurveChart(
            c1,
            w1,
            h1,
            [
              { label: 'Conventional MF (Fails Near-Far)', x: cdma.nearFarDb, y: cdma.mfBer, color: 'oklch(68% 0.2 25)' },
              { label: 'Decorrelator MUD', x: cdma.nearFarDb, y: cdma.decorrelatorBer, color: 'oklch(76% 0.16 70)', dashed: true },
              { label: 'SIC (Successive Canc.)', x: cdma.nearFarDb, y: cdma.sicBer, color: 'oklch(72% 0.18 145)' },
            ],
            { xLabel: 'Interferer Power Ratio P₂/P₁ (dB)', yLabel: 'User 1 BER', logY: true, yMin: 1e-6, yMax: 1 }
          );
        }
        break;
      }
    }
  }, [chapter.labMode, labTab, params]);

  const handleExportPython = () => {
    const code = generateChapterPythonCode(chapter.chapterNumber, mcConfig, params);
    try {
      const blob = new Blob([code], { type: 'text/x-python' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `proakis_ch${String(chapter.chapterNumber).padStart(2, '0')}_lab.py`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify(
        t({
          fa: `اسکریپت پایتون فصل ${chapter.chapterNumber} دانلود شد.`,
          en: `Downloaded Python script for Chapter ${chapter.chapterNumber}.`,
        })
      );
    } catch {
      navigator.clipboard?.writeText(code);
      onNotify(t({ fa: 'کد پایتون در کلیپ‌بورد کپی شد.', en: 'Python script copied to clipboard.' }));
    }
  };

  const hasSecondaryCanvas =
    chapter.labMode === 'ch03-modulation-psd' ||
    chapter.labMode === 'ch05-synchronization' ||
    chapter.labMode === 'ch15-mimo-svd';

  return (
    <section className="panel-card" aria-label={t({ fa: 'آزمایشگاه تعاملی', en: 'Interactive Lab' })}>
      {/* Mode Switch Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div className="tab-bar" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <button
            type="button"
            className={`tab-btn ${labTab === 'realtime' ? 'active' : ''}`}
            onClick={() => setLabTab('realtime')}
          >
            ⚡ {t({ fa: 'آزمایشگاه بلادرنگ ۶۰ فریم', en: 'Real-Time Interactive Lab' })}
          </button>
          {chapter.monteCarloSimType && (
            <button
              type="button"
              className={`tab-btn ${labTab === 'montecarlo' ? 'active' : ''}`}
              onClick={() => setLabTab('montecarlo')}
            >
              📊 {t({ fa: 'بنچمارک مونت‌کارلو BER', en: 'Monte Carlo BER Worker' })}
            </button>
          )}
        </div>

        <button type="button" onClick={handleExportPython} className="btn-export">
          <span>🐍</span>
          {t({ fa: 'خروجی پایتون (NumPy)', en: 'Export Python' })}
        </button>
      </div>

      {labTab === 'realtime' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Live Controls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '12px',
              padding: '12px',
              background: 'var(--clr-surface-2)',
              border: '1px solid var(--clr-border)',
              borderRadius: '8px',
            }}
          >
            {chapter.controls.map((ctrl) => {
              const val = params[ctrl.key] ?? ctrl.defaultValue;
              if (ctrl.type === 'range') {
                return (
                  <label key={ctrl.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span style={{ color: 'var(--clr-body)' }}>{t(ctrl.label)}</span>
                      <span style={{ color: 'var(--clr-accent)', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        {val} {ctrl.unit || ''}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="range-slider"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step}
                      value={Number(val)}
                      onChange={(e) => onChangeParam(ctrl.key, Number(e.target.value))}
                    />
                  </label>
                );
              }
              if (ctrl.type === 'select') {
                return (
                  <label key={ctrl.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--clr-body)' }}>{t(ctrl.label)}</span>
                    <select
                      value={String(val)}
                      onChange={(e) => onChangeParam(ctrl.key, e.target.value)}
                      style={{
                        background: 'var(--clr-bg)',
                        color: 'var(--clr-heading)',
                        border: '1px solid var(--clr-border)',
                        borderRadius: '6px',
                        padding: '6px 8px',
                        fontSize: '0.82rem',
                      }}
                    >
                      {ctrl.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {t(opt.label)}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              }
              return (
                <label
                  key={ctrl.key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.82rem',
                    color: 'var(--clr-body)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => onChangeParam(ctrl.key, e.target.checked)}
                    style={{ accentColor: 'var(--clr-accent)', width: '16px', height: '16px' }}
                  />
                  {t(ctrl.label)}
                </label>
              );
            })}
          </div>

          {/* Live Readout Badges */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {summaryStats.map((st, i) => (
              <div
                key={i}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'var(--clr-bg)',
                  border: '1px solid var(--clr-border)',
                  fontSize: '0.8rem',
                }}
              >
                <span style={{ color: 'var(--clr-muted)' }}>{t(st.label)}: </span>
                <strong style={{ color: 'var(--clr-accent)', fontFamily: 'var(--font-mono)' }}>
                  {st.value}
                </strong>
              </div>
            ))}
          </div>

          {/* Primary Real-Time Canvas */}
          <div ref={mainBoxRef} style={{ width: '100%', height: '310px' }}>
            <canvas
              ref={mainCanvasRef}
              style={{ width: '100%', height: '100%', display: 'block', borderRadius: '8px' }}
            />
          </div>

          {/* Secondary Real-Time Canvas for multi-view chapters */}
          {hasSecondaryCanvas && (
            <div ref={secondaryBoxRef} style={{ width: '100%', height: '220px' }}>
              <canvas
                ref={secondaryCanvasRef}
                style={{ width: '100%', height: '100%', display: 'block', borderRadius: '8px' }}
              />
            </div>
          )}
        </div>
      )}

      {labTab === 'montecarlo' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {error && (
            <div
              style={{
                backgroundColor: 'oklch(30% 0.2 25)',
                border: '1px solid oklch(50% 0.2 25)',
                color: '#fff',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.86rem',
              }}
            >
              {error}
            </div>
          )}
          <ControlPanel
            config={mcConfig}
            onChangeConfig={setMcConfig}
            onStart={() => start(mcConfig)}
            onStop={stop}
            onExportPython={handleExportPython}
            isRunning={isRunning}
          />
          <BerChart result={result} progress={progress} />
          <ConstellationDiagram result={result} />
        </div>
      )}
    </section>
  );
};
