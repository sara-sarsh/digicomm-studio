// src/core/signal-chain.ts
import { BilingualText } from '../i18n/LanguageContext';
import { ModulationType, ConstellationPoint } from './types';
import { getConstellationPoints } from './modulation';
import { hammingEncode74, hammingDecode74, convEncode, viterbiDecode } from './channel-coding';
import { ofdmModulate, ofdmDemodulate } from './ofdm';
import { computeMatchedFilterResponse, gramSchmidt } from './signal-space';
import { computeCpmPhaseTrajectory, computeModulationPsd } from './cpm-spectrum';
import { simulatePhaseLockLoop } from './synchronization';
import { computeEntropyAndHuffman, blockInterleave } from './information-theory';
import { generateEyeDiagram, simulateLmsEqualizer } from './equalizer';
import { simulateDsssJammer } from './spread-spectrum';
import { Xoshiro128Plus } from './prng';

export interface ProbeMetric {
  label: BilingualText;
  value: string;
}

export interface SignalProbeSnapshot {
  view: 'bits' | 'waveform' | 'spectrum' | 'constellation' | 'matrix';
  title: BilingualText;
  bits?: number[];
  bitHighlightIndices?: number[];
  xValues?: number[];
  yValues?: number[];
  yValuesSecondary?: number[];
  xLabel?: string;
  yLabel?: string;
  constellation?: ConstellationPoint[];
  matrixHeaders?: string[];
  matrixRows?: string[][];
  metrics: ProbeMetric[];
}

function addNoisePoints(
  clean: Float64Array,
  snrDb: number,
  bitsPerSym: number,
  count: number,
  phaseDeg: number = 0,
  seed: number = 0x99887766
): ConstellationPoint[] {
  const prng = new Xoshiro128Plus(seed);
  const M = clean.length / 2;
  const snrLin = Math.pow(10, snrDb / 10);
  const sigma = Math.sqrt(1 / (2 * bitsPerSym * Math.max(0.05, snrLin)));
  const rad = (phaseDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);

  const out: ConstellationPoint[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (prng.nextInt() >>> 0) % M;
    const x0 = clean[idx * 2];
    const y0 = clean[idx * 2 + 1];
    const rx = x0 * c - y0 * s;
    const ry = x0 * s + y0 * c;
    const u1 = Math.max(1e-12, prng.next());
    const u2 = prng.next();
    const nx = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
    const ny = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2) * sigma;
    const px = rx + nx;
    const py = ry + ny;

    let best = 0;
    let bestD = Infinity;
    for (let m = 0; m < M; m++) {
      const dx = px - clean[m * 2];
      const dy = py - clean[m * 2 + 1];
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    out.push({ iComponent: px, qComponent: py, correct: best === idx });
  }
  return out;
}

export function inspectSignalNode(
  chapterNumber: number,
  nodeId: string,
  params: Record<string, number | string | boolean>
): SignalProbeSnapshot {
  const snrDb = Number(params.snrDb ?? 10);
  const rolloff = Number(params.rolloff ?? 0.35);

  switch (chapterNumber) {
    case 1: {
      const rawBits = [1, 0, 1, 1, 0, 0, 1, 0];
      if (nodeId === 'source') {
        return {
          view: 'bits',
          title: { fa: 'بیت‌های خام منبع اطلاعات', en: 'Raw Information Source Bits' },
          bits: rawBits,
          metrics: [{ label: { fa: 'طول فریم نمونه', en: 'Sample Frame' }, value: '8 bits' }],
        };
      }
      if (nodeId === 'channel-enc') {
        const enc = Array.from(hammingEncode74(new Uint8Array(rawBits)));
        return {
          view: 'bits',
          title: { fa: 'بیت‌های کدشده همینگ (افزودن افزونگی)', en: 'Channel-Encoded Bits (Redundancy Added)' },
          bits: enc,
          bitHighlightIndices: [4, 5, 6, 11, 12, 13],
          metrics: [{ label: { fa: 'نرخ کد', en: 'Code Rate' }, value: 'R = 4/7' }],
        };
      }
      if (nodeId === 'channel') {
        const pts = addNoisePoints(getConstellationPoints(ModulationType.QPSK), snrDb, 2, 120);
        return {
          view: 'constellation',
          title: { fa: 'سیگنال آغشته به نویز در کانال', en: 'Noisy Channel Output (I/Q)' },
          constellation: pts,
          metrics: [{ label: { fa: 'نسبت سیگنال به نویز', en: 'Eb/N0' }, value: `${snrDb} dB` }],
        };
      }
      const enc = Array.from(hammingEncode74(new Uint8Array(rawBits)));
      const dec = Array.from(hammingDecode74(new Uint8Array(enc)));
      return {
        view: 'bits',
        title: { fa: 'بیت‌های بازیابی‌شده در مقصد', en: 'Recovered Bits at Sink' },
        bits: dec,
        metrics: [{ label: { fa: 'تطابق با منبع', en: 'Match' }, value: '100%' }],
      };
    }

    case 2: {
      const s1 = new Float64Array([1, 1, 1, 1, 0, 0, 0, 0]);
      const s2 = new Float64Array([0, 0, 1, 1, 1, 1, 0, 0]);
      const s3 = new Float64Array([1, 1, 0, 0, -1, -1, 0, 0]);
      const gs = gramSchmidt([s1, s2, s3], 0.25);
      if (nodeId === 'gs-basis') {
        const y1 = Array.from(gs.basis[0] || []);
        const y2 = Array.from(gs.basis[1] || []);
        return {
          view: 'waveform',
          title: { fa: 'توابع پایه متعامد φ₁(t) و φ₂(t)', en: 'Orthonormal Basis φ₁(t) & φ₂(t)' },
          xValues: y1.map((_, i) => i),
          yValues: y1,
          yValuesSecondary: y2,
          xLabel: 'Sample n',
          yLabel: 'Amplitude',
          metrics: [{ label: { fa: 'بعد فضای سیگنال', en: 'Signal Space Dim' }, value: `${gs.basis.length}` }],
        };
      }
      return {
        view: 'matrix',
        title: { fa: 'مختصات تصویر برداری سیگنال‌ها', en: 'Signal Space Projection Vectors' },
        matrixHeaders: ['Signal', 's·φ₁', 's·φ₂', 'Energy'],
        matrixRows: gs.projections.map((p, idx) => [
          `s${idx + 1}(t)`,
          (p[0] ?? 0).toFixed(3),
          (p[1] ?? 0).toFixed(3),
          (p.reduce((a, b) => a + b * b, 0)).toFixed(2),
        ]),
        metrics: [{ label: { fa: 'شرط تعامد', en: 'Orthogonality' }, value: '⟨φᵢ, φⱼ⟩ = δᵢⱼ' }],
      };
    }

    case 3: {
      const modIdx = Number(params.modulation ?? ModulationType.QAM16) as ModulationType;
      const hMod = Number(params.cpmIndex ?? 0.5);
      if (nodeId === 'cpm-phase') {
        const traj = computeCpmPhaseTrajectory([1, 0, 1, 1, 0, 0, 1, 0], hMod, 16);
        return {
          view: 'waveform',
          title: { fa: 'مسیر فاز پیوسته CPFSK / MSK', en: 'Continuous Phase Trajectory φ(t)' },
          xValues: Array.from(traj.tSymbols),
          yValues: Array.from(traj.phaseRad),
          xLabel: 't / T',
          yLabel: 'Phase (rad)',
          metrics: [{ label: { fa: 'شاخص مدولاسیون', en: 'Modulation Index h' }, value: hMod.toFixed(2) }],
        };
      }
      if (nodeId === 'psd') {
        const psd = computeModulationPsd(rolloff, 80, 2.5);
        return {
          view: 'spectrum',
          title: { fa: 'چگالی طیف توان نرمال‌شده (QPSK vs MSK)', en: 'Normalized PSD: QPSK vs MSK' },
          xValues: Array.from(psd.freqNormalized),
          yValues: Array.from(psd.qpskDb),
          yValuesSecondary: Array.from(psd.mskDb),
          xLabel: 'f · Tb',
          yLabel: 'PSD (dB)',
          metrics: [{ label: { fa: 'پهنای لوب اصلی MSK', en: 'MSK Main Lobe' }, value: '0.75 / Tb' }],
        };
      }
      const clean = getConstellationPoints(modIdx);
      const pts = addNoisePoints(clean, snrDb, Math.log2(clean.length / 2), 160);
      return {
        view: 'constellation',
        title: { fa: 'نقاط صورت فلکی مدولاتور (I/Q)', en: 'Modulator Constellation Points (I/Q)' },
        constellation: pts,
        metrics: [{ label: { fa: 'تعداد سطوح M', en: 'Constellation Size M' }, value: `${clean.length / 2}` }],
      };
    }

    case 4: {
      const pulse = String(params.pulseShape ?? 'rect') as 'rect' | 'halfsine' | 'rrc';
      const mf = computeMatchedFilterResponse(pulse, snrDb, 28);
      if (nodeId === 'matched-filter') {
        return {
          view: 'waveform',
          title: { fa: 'خروجی فیلتر منطبق (پاک در برابر نویزی)', en: 'Matched Filter Output (Clean vs Noisy)' },
          xValues: Array.from(mf.tNormalized),
          yValues: Array.from(mf.mfClean),
          yValuesSecondary: Array.from(mf.mfNoisy),
          xLabel: 't / T',
          yLabel: 'y(t)',
          metrics: [{ label: { fa: 'بیشینه SNR در لحظه', en: 'Peak Sampling Instant' }, value: 't = T' }],
        };
      }
      const pts = addNoisePoints(getConstellationPoints(ModulationType.QPSK), snrDb, 2, 160);
      return {
        view: 'constellation',
        title: { fa: 'بردار مشاهده‌شده در ورودی آشکارساز ML', en: 'Observation Vector at ML Detector' },
        constellation: pts,
        metrics: [{ label: { fa: 'نرخ سیگنال به نویز', en: 'Eb/N0' }, value: `${snrDb} dB` }],
      };
    }

    case 5: {
      const phaseOffset = Number(params.phaseOffsetDeg ?? 35);
      const freqOffset = Number(params.freqOffset ?? 0.008);
      const loopGain = Number(params.loopGain ?? 0.12);
      const pll = simulatePhaseLockLoop(phaseOffset, freqOffset, loopGain, snrDb, 140);
      if (nodeId === 'rx-offset') {
        return {
          view: 'constellation',
          title: { fa: 'صورت فلکی پیش از قفل فاز (چرخان)', en: 'Constellation Before Carrier Lock' },
          constellation: pll.unlockedConstellation,
          metrics: [{ label: { fa: 'آفست فاز اولیه', en: 'Initial Phase Offset' }, value: `${phaseOffset}°` }],
        };
      }
      if (nodeId === 'loop-filter') {
        return {
          view: 'waveform',
          title: { fa: 'منحنی همگرایی خطای فاز حلقه PLL', en: 'PLL Phase Error Convergence (°)' },
          xValues: Array.from(pll.symbolIndices),
          yValues: Array.from(pll.phaseErrorDeg),
          xLabel: 'Symbol n',
          yLabel: 'Phase Error (°)',
          metrics: [{ label: { fa: 'خطای ماندگار', en: 'Steady-State Error' }, value: `${pll.steadyStateErrorDeg.toFixed(2)}°` }],
        };
      }
      return {
        view: 'constellation',
        title: { fa: 'صورت فلکی قفل‌شده پس از Costas Loop', en: 'Locked Constellation After Costas Loop' },
        constellation: pll.lockedConstellation,
        metrics: [{ label: { fa: 'بهره حلقه Kp', en: 'Loop Gain Kp' }, value: loopGain.toFixed(2) }],
      };
    }

    case 6: {
      const p1 = Number(params.p1 ?? 0.45);
      const p2 = (1 - p1) * 0.55;
      const p3 = (1 - p1) * 0.30;
      const p4 = Math.max(0.01, 1 - p1 - p2 - p3);
      const huff = computeEntropyAndHuffman([p1, p2, p3, p4]);
      return {
        view: 'matrix',
        title: { fa: 'جدول کدگذاری هافمن و آنتروپی منبع', en: 'Huffman Source Coding & Entropy Table' },
        matrixHeaders: ['Symbol', 'P(x)', 'Codeword', 'Length'],
        matrixRows: huff.codes.map((c) => [
          c.symbol,
          c.probability.toFixed(3),
          c.code,
          String(c.code.length),
        ]),
        metrics: [
          { label: { fa: 'آنتروپی H(X)', en: 'Entropy H(X)' }, value: `${huff.entropyBits.toFixed(3)} bits` },
          { label: { fa: 'طول میانگین L̄', en: 'Avg Length L̄' }, value: `${huff.avgLengthBits.toFixed(3)} bits` },
        ],
      };
    }

    case 7: {
      const msg = [
        Number(params.b0 ?? 1),
        Number(params.b1 ?? 0),
        Number(params.b2 ?? 1),
        Number(params.b3 ?? 1),
      ];
      const errPos = Number(params.errorBit ?? 2); // 0 = no error, 1..7 = bit position
      const cw = Array.from(hammingEncode74(new Uint8Array(msg)));
      if (nodeId === 'encoder') {
        return {
          view: 'bits',
          title: { fa: 'کدواژه ۷ بیتی سیستماتیک همینگ (7,4)', en: 'Systematic Hamming(7,4) Codeword' },
          bits: cw,
          bitHighlightIndices: [4, 5, 6],
          metrics: [{ label: { fa: 'بیت‌های توازن (Parity)', en: 'Parity Bits' }, value: '3 bits' }],
        };
      }
      const rx = [...cw];
      if (errPos >= 1 && errPos <= 7) rx[errPos - 1] ^= 1;
      if (nodeId === 'channel-err') {
        return {
          view: 'bits',
          title: { fa: 'بردار دریافتی r = c ⊕ e', en: 'Received Vector r = c ⊕ e' },
          bits: rx,
          bitHighlightIndices: errPos >= 1 ? [errPos - 1] : [],
          metrics: [{ label: { fa: 'مکان خطای تزریقی', en: 'Injected Error Pos' }, value: errPos === 0 ? 'None' : `Bit #${errPos}` }],
        };
      }
      const decoded = Array.from(hammingDecode74(new Uint8Array(rx)));
      return {
        view: 'bits',
        title: { fa: 'پیام تصحیح‌شده پس از سندرم s = r·Hᵀ', en: 'Corrected Message via Syndrome Decoding' },
        bits: decoded,
        metrics: [{ label: { fa: 'بازیابی صحیح', en: 'Recovered' }, value: decoded.every((b, i) => b === msg[i]) ? '✓ 100%' : '✗' }],
      };
    }

    case 8: {
      const info = [1, 0, 1, 1, 0, 1, 0, 0];
      const coded = Array.from(convEncode(new Uint8Array(info)));
      if (nodeId === 'conv-enc') {
        return {
          view: 'bits',
          title: { fa: 'خروجی کدگذار کانولوشنال (R=1/2, K=3)', en: 'Convolutional Encoder Output (R=1/2, K=3)' },
          bits: coded,
          metrics: [{ label: { fa: 'فاصله آزاد d_free', en: 'Free Distance' }, value: '5' }],
        };
      }
      const soft = new Float64Array(coded.length);
      for (let i = 0; i < coded.length; i++) {
        soft[i] = coded[i] === 0 ? 1.0 : -1.0;
      }
      if (nodeId === 'soft-channel') soft[2] = -0.35; // introduce soft flip
      const decoded = Array.from(viterbiDecode(soft, info.length));
      return {
        view: 'bits',
        title: { fa: 'بیت‌های مسیر برنده الگوریتم ویتربی', en: 'Viterbi Survivor Path Output Bits' },
        bits: decoded,
        metrics: [{ label: { fa: 'خطای باقی‌مانده', en: 'Residual Errors' }, value: `${decoded.filter((b, i) => b !== info[i]).length}` }],
      };
    }

    case 9: {
      const isi = Number(params.isiStrength ?? 0);
      const eye = generateEyeDiagram(rolloff, snrDb, isi, 24, 20);
      if (nodeId === 'pulse-filter') {
        return {
          view: 'waveform',
          title: { fa: 'پاسخ ضربه فیلتر کسینوس بالارفته p(t)', en: 'Raised Cosine Impulse Response p(t)' },
          xValues: Array.from({ length: eye.impulseResponse.length }, (_, i) => i - Math.floor(eye.impulseResponse.length / 2)),
          yValues: Array.from(eye.impulseResponse),
          xLabel: 'Sample Offset',
          yLabel: 'p(t)',
          metrics: [{ label: { fa: 'ضریب رول‌آف α', en: 'Roll-off α' }, value: rolloff.toFixed(2) }],
        };
      }
      return {
        view: 'waveform',
        title: { fa: 'نمونه رد سیگنال در خروجی نمونه‌بردار', en: 'Sampled Baseband Waveform Trace' },
        xValues: Array.from({ length: eye.traces[0]?.length ?? 0 }, (_, i) => i / eye.samplesPerSymbol),
        yValues: Array.from(eye.traces[0] ?? []),
        yValuesSecondary: Array.from(eye.traces[1] ?? []),
        xLabel: 't / T',
        yLabel: 'Amplitude',
        metrics: [{ label: { fa: 'بازشدگی عمودی چشم', en: 'Vertical Eye Opening' }, value: eye.eyeOpening.toFixed(2) }],
      };
    }

    case 10: {
      const mu = Number(params.stepSize ?? 0.04);
      const sev = Number(params.channelSeverity ?? 0.45);
      const lms = simulateLmsEqualizer(mu, 9, sev, snrDb, 200);
      if (nodeId === 'eq-weights') {
        return {
          view: 'matrix',
          title: { fa: 'ضرایب تپ اکولایزر همگراشده w[n]', en: 'Converged Equalizer Filter Taps w[n]' },
          matrixHeaders: lms.weights.length <= 9 ? Array.from(lms.weights, (_, i) => `w[${i}]`) : ['Tap'],
          matrixRows: [Array.from(lms.weights, (w) => w.toFixed(3))],
          metrics: [{ label: { fa: 'گام یادگیری μ', en: 'Step Size μ' }, value: mu.toFixed(3) }],
        };
      }
      return {
        view: 'waveform',
        title: { fa: 'منحنی کاهش خطای میانگین مربعات (MSE)', en: 'LMS Learning Curve (MSE in dB)' },
        xValues: Array.from(lms.iterations),
        yValues: Array.from(lms.mseDb),
        xLabel: 'Iteration n',
        yLabel: 'MSE (dB)',
        metrics: [{ label: { fa: 'MSE نهایی', en: 'Final MSE' }, value: `${lms.mseDb[lms.mseDb.length - 1].toFixed(1)} dB` }],
      };
    }

    case 11: {
      const N = 32;
      const Ncp = Number(params.cpLength ?? 8);
      const qpsk = getConstellationPoints(ModulationType.QPSK);
      const txFreq = new Float64Array(N * 2);
      for (let i = 0; i < N; i++) {
        const idx = i % 4;
        txFreq[i * 2] = qpsk[idx * 2];
        txFreq[i * 2 + 1] = qpsk[idx * 2 + 1];
      }
      const timeSig = ofdmModulate(txFreq, N, Ncp);
      if (nodeId === 'ifft-cp') {
        return {
          view: 'waveform',
          title: { fa: 'شکل‌موج زمانی OFDM (مولفه I) با پیشوند چرخه‌ای', en: 'OFDM Time Signal (In-Phase) + Cyclic Prefix' },
          xValues: Array.from({ length: N + Ncp }, (_, i) => i),
          yValues: Array.from({ length: N + Ncp }, (_, i) => timeSig[i * 2]),
          xLabel: 'Sample n',
          yLabel: 'Re{x[n]}',
          metrics: [{ label: { fa: 'طول CP', en: 'CP Length' }, value: `${Ncp} samples` }],
        };
      }
      const rxFreq = ofdmDemodulate(timeSig, N, Ncp);
      const pts: ConstellationPoint[] = [];
      for (let i = 0; i < N; i++) {
        pts.push({ iComponent: rxFreq[i * 2], qComponent: rxFreq[i * 2 + 1], correct: true });
      }
      return {
        view: 'constellation',
        title: { fa: 'زیرحامل‌های بازیابی‌شده پس از FFT', en: 'Recovered Subcarriers After FFT' },
        constellation: pts,
        metrics: [{ label: { fa: 'تعداد زیرحامل', en: 'Subcarriers N' }, value: `${N}` }],
      };
    }

    case 12: {
      const deg = Number(params.pnDegree ?? 4) as 3 | 4 | 5 | 6;
      const jsDb = Number(params.jammerDb ?? 8);
      const dsss = simulateDsssJammer(deg, jsDb);
      const wave =
        nodeId === 'pn-spread'
          ? dsss.spreadWave
          : nodeId === 'despread'
          ? dsss.despreadWave
          : dsss.dataWave;
      return {
        view: 'waveform',
        title: { fa: 'سیگنال طیف گسترده در گره انتخابی', en: 'Spread Spectrum Signal at Selected Node' },
        xValues: Array.from({ length: wave.length }, (_, i) => i),
        yValues: Array.from(wave),
        xLabel: 'Chip Index',
        yLabel: 'Amplitude',
        metrics: [
          { label: { fa: 'بهره پردازش (Gp)', en: 'Processing Gain' }, value: `${dsss.processingGainDb.toFixed(1)} dB` },
        ],
      };
    }

    case 14: {
      const bits = [1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0];
      const interleaved = blockInterleave(bits, 3, 4);
      return {
        view: 'bits',
        title:
          nodeId === 'interleaver'
            ? { fa: 'بیت‌ها پس از درهم‌تنیدگی بلوکی (Interleaver 3×4)', en: 'Block-Interleaved Stream (3×4)' }
            : { fa: 'بیت‌های ورودی پیش از درهم‌تنیدگی', en: 'Original Stream Before Interleaver' },
        bits: nodeId === 'interleaver' ? interleaved : bits,
        metrics: [{ label: { fa: 'عمق درهم‌تنیدگی', en: 'Interleaver Depth' }, value: '3 × 4' }],
      };
    }

    case 13:
    case 15:
    case 16:
    default: {
      const pts = addNoisePoints(getConstellationPoints(ModulationType.QPSK), snrDb, 2, 160);
      return {
        view: 'constellation',
        title: { fa: 'نمایش فضای I/Q در گره انتخابی', en: 'I/Q Signal Space at Selected Node' },
        constellation: pts,
        metrics: [{ label: { fa: 'نسبت SNR', en: 'SNR' }, value: `${snrDb} dB` }],
      };
    }
  }
}
