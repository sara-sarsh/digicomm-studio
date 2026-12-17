// src/core/multiuser.ts
import { qFunction } from './ber-math';

export interface MultiuserComparisonResult {
  nearFarDb: Float64Array;
  mfBer: Float64Array;
  decorrelatorBer: Float64Array;
  sicBer: Float64Array;
}

/**
 * 2-User CDMA Multiuser Detection under Near-Far Problem (Proakis §16.3)
 * Compares Conventional Matched Filter, Decorrelator, and SIC.
 */
export function simulateCdmaNearFar(
  crossCorrelation: number = 0.25,
  snrUser1Db: number = 10,
  nearFarMaxDb: number = 20,
  points: number = 41
): MultiuserComparisonResult {
  const nearFarDb = new Float64Array(points);
  const mfBer = new Float64Array(points);
  const decorrelatorBer = new Float64Array(points);
  const sicBer = new Float64Array(points);

  const rho = Math.min(0.9, Math.max(0, crossCorrelation));
  const snr1 = Math.pow(10, snrUser1Db / 10);
  const amp1 = Math.sqrt(snr1);

  for (let i = 0; i < points; i++) {
    const nfDb = (i / (points - 1)) * nearFarMaxDb;
    nearFarDb[i] = nfDb;
    const amp2 = amp1 * Math.pow(10, nfDb / 20);

    // Conventional MF: P_e = 0.5*Q(sqrt(2)*A1*(1 - rho*A2/A1)) + 0.5*Q(sqrt(2)*A1*(1 + rho*A2/A1))
    const termMinus = Math.sqrt(2) * (amp1 - rho * amp2);
    const termPlus = Math.sqrt(2) * (amp1 + rho * amp2);
    mfBer[i] = Math.max(1e-6, 0.5 * qFunction(termMinus) + 0.5 * qFunction(termPlus));

    // Decorrelating Detector: completely cancels MAI with noise enhancement 1/(1 - rho^2)
    decorrelatorBer[i] = Math.max(1e-6, qFunction(Math.sqrt(2 * snr1 * (1 - rho * rho))));

    // Successive Interference Cancellation (SIC): decodes strong user 2 first, subtracts, then user 1
    const p2Err = qFunction(Math.sqrt(2) * (amp2 - rho * amp1));
    const p1GivenCorrect2 = qFunction(Math.sqrt(2 * snr1));
    sicBer[i] = Math.max(1e-6, (1 - p2Err) * p1GivenCorrect2 + p2Err * mfBer[i]);
  }

  return { nearFarDb, mfBer, decorrelatorBer, sicBer };
}

export interface AlohaThroughputResult {
  offeredLoadG: Float64Array;
  pureAloha: Float64Array;
  slottedAloha: Float64Array;
}

/**
 * Random Access Throughput: Pure vs Slotted ALOHA (Proakis §16.5-1)
 */
export function computeAlohaThroughput(
  gMax: number = 3.0,
  points: number = 80
): AlohaThroughputResult {
  const offeredLoadG = new Float64Array(points);
  const pureAloha = new Float64Array(points);
  const slottedAloha = new Float64Array(points);

  for (let i = 0; i < points; i++) {
    const g = (i / (points - 1)) * gMax;
    offeredLoadG[i] = g;
    pureAloha[i] = g * Math.exp(-2 * g);
    slottedAloha[i] = g * Math.exp(-g);
  }

  return { offeredLoadG, pureAloha, slottedAloha };
}

/**
 * 2-User Gaussian MAC Capacity Pentagon Vertices (Proakis §16.2)
 */
export function computeMacCapacityRegion(
  snr1Db: number,
  snr2Db: number
): {
  c1Max: number;
  c2Max: number;
  cSum: number;
  c1CornerA: number;
  c2CornerB: number;
} {
  const p1 = Math.pow(10, snr1Db / 10);
  const p2 = Math.pow(10, snr2Db / 10);
  const c1Max = Math.log2(1 + p1);
  const c2Max = Math.log2(1 + p2);
  const cSum = Math.log2(1 + p1 + p2);
  const c1CornerA = Math.max(0, cSum - c2Max);
  const c2CornerB = Math.max(0, cSum - c1Max);

  return { c1Max, c2Max, cSum, c1CornerA, c2CornerB };
}
