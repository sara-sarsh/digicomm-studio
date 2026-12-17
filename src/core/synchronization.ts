// src/core/synchronization.ts
import { Xoshiro128Plus } from './prng';
import { ConstellationPoint } from './types';

export interface PllSimulationResult {
  symbolIndices: Float64Array;
  phaseErrorDeg: Float64Array;
  unlockedConstellation: ConstellationPoint[];
  lockedConstellation: ConstellationPoint[];
  steadyStateErrorDeg: number;
}

/**
 * 2nd-Order Decision-Directed Costas / Carrier Phase Lock Loop (Proakis §5.2)
 */
export function simulatePhaseLockLoop(
  phaseOffsetDeg: number,
  freqOffsetNorm: number,
  loopGain: number,
  snrDb: number,
  numSymbols: number = 160,
  seed: number = 0x55aa1122
): PllSimulationResult {
  const symbolIndices = new Float64Array(numSymbols);
  const phaseErrorDeg = new Float64Array(numSymbols);
  const unlockedConstellation: ConstellationPoint[] = [];
  const lockedConstellation: ConstellationPoint[] = [];

  const prng = new Xoshiro128Plus(seed);
  const snrLin = Math.pow(10, snrDb / 10);
  const sigma = Math.sqrt(1 / (4 * Math.max(0.1, snrLin))); // QPSK k=2

  let truePhase = (phaseOffsetDeg * Math.PI) / 180;
  const omega = 2 * Math.PI * freqOffsetNorm;
  let estPhase = 0;
  let integrator = 0;
  const kp = loopGain;
  const ki = loopGain * loopGain * 0.25;

  const invSqrt2 = Math.SQRT1_2;

  for (let n = 0; n < numSymbols; n++) {
    symbolIndices[n] = n;
    const bI = (prng.nextInt() & 1) === 0 ? 1 : -1;
    const bQ = (prng.nextInt() & 1) === 0 ? 1 : -1;
    const sI = bI * invSqrt2;
    const sQ = bQ * invSqrt2;

    const u1 = Math.max(1e-12, prng.next());
    const u2 = prng.next();
    const nI = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
    const nQ = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2) * sigma;

    // Rotate by true carrier offset
    const cosT = Math.cos(truePhase);
    const sinT = Math.sin(truePhase);
    const rI = sI * cosT - sQ * sinT + nI;
    const rQ = sI * sinT + sQ * cosT + nQ;

    if (n >= numSymbols - 80) {
      const detUnI = rI >= 0 ? 1 : -1;
      const detUnQ = rQ >= 0 ? 1 : -1;
      unlockedConstellation.push({
        iComponent: rI,
        qComponent: rQ,
        correct: detUnI === bI && detUnQ === bQ,
      });
    }

    // Derotate by current NCO estimate
    const cosE = Math.cos(-estPhase);
    const sinE = Math.sin(-estPhase);
    const zI = rI * cosE - rQ * sinE;
    const zQ = rI * sinE + rQ * cosE;

    const decI = zI >= 0 ? invSqrt2 : -invSqrt2;
    const decQ = zQ >= 0 ? invSqrt2 : -invSqrt2;

    if (n >= numSymbols - 80) {
      lockedConstellation.push({
        iComponent: zI,
        qComponent: zQ,
        correct: (zI >= 0 ? 1 : -1) === bI && (zQ >= 0 ? 1 : -1) === bQ,
      });
    }

    // Decision-directed phase error detector: Im{ z * dec* }
    const phaseErr = zQ * decI - zI * decQ;
    integrator += ki * phaseErr;
    estPhase += kp * phaseErr + integrator;

    // Wrap residual error to [-180, 180]
    let diff = ((truePhase - estPhase) * 180) / Math.PI;
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;
    phaseErrorDeg[n] = diff;

    truePhase += omega;
  }

  let tailSum = 0;
  const tailCount = Math.min(20, numSymbols);
  for (let i = numSymbols - tailCount; i < numSymbols; i++) {
    tailSum += Math.abs(phaseErrorDeg[i]);
  }

  return {
    symbolIndices,
    phaseErrorDeg,
    unlockedConstellation,
    lockedConstellation,
    steadyStateErrorDeg: tailSum / tailCount,
  };
}

/**
 * Early-Late Gate Timing Error Detector S-Curve (Proakis §5.3)
 */
export function computeTimingSCurve(rolloff: number = 0.35, points: number = 61): {
  tauNormalized: Float64Array;
  sCurve: Float64Array;
} {
  const tauNormalized = new Float64Array(points);
  const sCurve = new Float64Array(points);
  const delta = 0.25;

  const rcVal = (t: number) => {
    if (Math.abs(t) < 1e-8) return 1;
    if (rolloff > 0 && Math.abs(Math.abs(t) - 1 / (2 * rolloff)) < 1e-6) {
      return (rolloff / 2) * Math.sin(Math.PI / (2 * rolloff));
    }
    const sinc = Math.sin(Math.PI * t) / (Math.PI * t);
    return sinc * (Math.cos(Math.PI * rolloff * t) / (1 - Math.pow(2 * rolloff * t, 2)));
  };

  for (let i = 0; i < points; i++) {
    const tau = -0.5 + (i / (points - 1));
    tauNormalized[i] = tau;
    const early = Math.pow(rcVal(tau - delta), 2);
    const late = Math.pow(rcVal(tau + delta), 2);
    sCurve[i] = late - early;
  }

  return { tauNormalized, sCurve };
}
