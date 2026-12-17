// src/core/cpm-spectrum.ts

export interface CpmTrajectoryResult {
  tSymbols: Float64Array;
  phaseRad: Float64Array;
  iWave: Float64Array;
  qWave: Float64Array;
}

/**
 * Continuous-Phase Frequency Shift Keying / MSK Phase Trajectory (Proakis §3.3)
 * h = 0.5 corresponds to Minimum Shift Keying (MSK).
 */
export function computeCpmPhaseTrajectory(
  bits: number[],
  h: number = 0.5,
  samplesPerSymbol: number = 24
): CpmTrajectoryResult {
  const totalSamples = bits.length * samplesPerSymbol;
  const tSymbols = new Float64Array(totalSamples);
  const phaseRad = new Float64Array(totalSamples);
  const iWave = new Float64Array(totalSamples);
  const qWave = new Float64Array(totalSamples);

  let phaseOffset = 0;
  for (let symIdx = 0; symIdx < bits.length; symIdx++) {
    const polarity = bits[symIdx] === 1 ? 1 : -1;
    for (let s = 0; s < samplesPerSymbol; s++) {
      const idx = symIdx * samplesPerSymbol + s;
      const frac = s / samplesPerSymbol;
      tSymbols[idx] = symIdx + frac;
      const phi = phaseOffset + Math.PI * h * polarity * frac;
      phaseRad[idx] = phi;
      iWave[idx] = Math.cos(phi);
      qWave[idx] = Math.sin(phi);
    }
    phaseOffset += Math.PI * h * polarity;
  }

  return { tSymbols, phaseRad, iWave, qWave };
}

export interface PsdComparisonResult {
  freqNormalized: Float64Array; // f * T
  bpskDb: Float64Array;
  qpskDb: Float64Array;
  mskDb: Float64Array;
  rcDb: Float64Array;
}

function sinc(x: number): number {
  if (Math.abs(x) < 1e-8) return 1;
  const px = Math.PI * x;
  return Math.sin(px) / px;
}

/**
 * Normalized Power Spectral Density S(fT)/T in dB (Proakis §3.4)
 */
export function computeModulationPsd(
  rolloff: number = 0.35,
  numPoints: number = 120,
  fMax: number = 3.0
): PsdComparisonResult {
  const freqNormalized = new Float64Array(numPoints);
  const bpskDb = new Float64Array(numPoints);
  const qpskDb = new Float64Array(numPoints);
  const mskDb = new Float64Array(numPoints);
  const rcDb = new Float64Array(numPoints);

  const floorDb = -60;
  const toDb = (val: number) => Math.max(floorDb, 10 * Math.log10(Math.max(1e-7, val)));

  for (let i = 0; i < numPoints; i++) {
    const fT = (i / (numPoints - 1)) * fMax; // f * Tb
    freqNormalized[i] = fT;

    // BPSK rectangular pulse: sinc^2(f*Tb)
    const sBpsk = Math.pow(sinc(fT), 2);
    bpskDb[i] = toDb(sBpsk);

    // QPSK rectangular pulse (Ts = 2*Tb): 2 * sinc^2(2*f*Tb)
    const sQpsk = 2 * Math.pow(sinc(2 * fT), 2);
    qpskDb[i] = toDb(sQpsk);

    // MSK (Proakis §3.4-5, Eq. 3.4-63): (16 / pi^2) * [cos(2*pi*f*Tb) / (1 - (4*f*Tb)^2)]^2
    const denom = 1 - Math.pow(4 * fT, 2);
    let mskLinear: number;
    if (Math.abs(denom) < 1e-4) {
      mskLinear = (16 / (Math.PI * Math.PI)) * Math.pow(Math.PI / 4, 2);
    } else {
      mskLinear = (16 / (Math.PI * Math.PI)) * Math.pow(Math.cos(2 * Math.PI * fT) / denom, 2);
    }
    mskDb[i] = toDb(mskLinear);

    // Raised Cosine pulse shaped QPSK (f*Ts = 2*f*Tb)
    const fTs = 2 * fT;
    let rcLin = 0;
    if (fTs <= (1 - rolloff) / 2) {
      rcLin = 1;
    } else if (fTs <= (1 + rolloff) / 2 && rolloff > 0) {
      rcLin = 0.5 * (1 + Math.cos((Math.PI / rolloff) * (fTs - (1 - rolloff) / 2)));
    }
    rcDb[i] = toDb(rcLin * rcLin * 2);
  }

  return { freqNormalized, bpskDb, qpskDb, mskDb, rcDb };
}
