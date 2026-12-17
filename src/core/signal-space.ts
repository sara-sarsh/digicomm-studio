// src/core/signal-space.ts
import { qFunction } from './ber-math';
import { Xoshiro128Plus } from './prng';
import { rootRaisedCosine } from './pulse-shaping';

export interface GramSchmidtResult {
  basis: Float64Array[];
  projections: number[][]; // projections[signalIdx][basisIdx]
  energies: number[];
}

function innerProduct(a: Float64Array, b: Float64Array, dt: number): number {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    sum += a[i] * b[i];
  }
  return sum * dt;
}

/**
 * Gram-Schmidt Orthonormalization Procedure (Proakis & Salehi 5th Ed., §2.2-4)
 */
export function gramSchmidt(
  signals: Float64Array[],
  dt: number = 1,
  tol: number = 1e-10
): GramSchmidtResult {
  const basis: Float64Array[] = [];
  const energies: number[] = [];

  for (let m = 0; m < signals.length; m++) {
    const s = signals[m];
    const g = new Float64Array(s.length);
    for (let i = 0; i < s.length; i++) g[i] = s[i];

    for (let k = 0; k < basis.length; k++) {
      const phi = basis[k];
      const proj = innerProduct(s, phi, dt);
      for (let i = 0; i < g.length; i++) {
        g[i] -= proj * phi[i];
      }
    }

    const energy = innerProduct(g, g, dt);
    if (energy > tol) {
      const norm = Math.sqrt(energy);
      const phiNew = new Float64Array(g.length);
      for (let i = 0; i < g.length; i++) {
        phiNew[i] = g[i] / norm;
      }
      basis.push(phiNew);
      energies.push(energy);
    }
  }

  const projections = signals.map((s) =>
    basis.map((phi) => innerProduct(s, phi, dt))
  );

  return { basis, projections, energies };
}

/**
 * Tail probability bounds comparison (Proakis §2.4): Exact Q(x) vs Chernoff Bound
 */
export function compareTailBounds(xMax: number = 5, points: number = 60): {
  x: Float64Array;
  qExact: Float64Array;
  chernoff: Float64Array;
} {
  const x = new Float64Array(points);
  const qExact = new Float64Array(points);
  const chernoff = new Float64Array(points);

  for (let i = 0; i < points; i++) {
    const val = (i / (points - 1)) * xMax;
    x[i] = val;
    qExact[i] = qFunction(val);
    chernoff[i] = Math.exp(-0.5 * val * val);
  }

  return { x, qExact, chernoff };
}

export interface MatchedFilterResult {
  tNormalized: Float64Array;
  txPulse: Float64Array;
  mfClean: Float64Array;
  mfNoisy: Float64Array;
  sampleIndex: number;
}

/**
 * Matched Filter Response for AWGN Channel (Proakis §4.2-2)
 */
export function computeMatchedFilterResponse(
  pulseType: 'rect' | 'halfsine' | 'rrc',
  snrDb: number,
  sps: number = 32,
  seed: number = 0x13572468
): MatchedFilterResult {
  const pulse = new Float64Array(sps);
  if (pulseType === 'rect') {
    const amp = 1 / Math.sqrt(sps);
    pulse.fill(amp);
  } else if (pulseType === 'halfsine') {
    let e = 0;
    for (let i = 0; i < sps; i++) {
      pulse[i] = Math.sin((Math.PI * (i + 0.5)) / sps);
      e += pulse[i] * pulse[i];
    }
    const scale = 1 / Math.sqrt(e);
    for (let i = 0; i < sps; i++) pulse[i] *= scale;
  } else {
    const rrc = rootRaisedCosine(sps | 1, 0.35, 1, sps / 2);
    for (let i = 0; i < sps; i++) pulse[i] = rrc[i % rrc.length];
    let e = 0;
    for (let i = 0; i < sps; i++) e += pulse[i] * pulse[i];
    const scale = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < sps; i++) pulse[i] *= scale;
  }

  const outLen = 2 * sps - 1;
  const mfClean = new Float64Array(outLen);
  const mfNoisy = new Float64Array(outLen);
  const tNormalized = new Float64Array(outLen);
  const txPulse = new Float64Array(outLen);

  for (let i = 0; i < sps; i++) {
    txPulse[i] = pulse[i];
  }

  // Matched filter h_opt(t) = s(T - t) => convolution = autocorrelation
  for (let n = 0; n < outLen; n++) {
    tNormalized[n] = (n + 1) / sps;
    let sum = 0;
    for (let k = 0; k < sps; k++) {
      const idx = n - k;
      if (idx >= 0 && idx < sps) {
        sum += pulse[idx] * pulse[sps - 1 - k];
      }
    }
    mfClean[n] = sum;
  }

  // Add filtered AWGN noise correlated by matched filter
  const snrLin = Math.pow(10, snrDb / 10);
  const sigma = Math.sqrt(1 / (2 * Math.max(0.05, snrLin)));
  const prng = new Xoshiro128Plus(seed);
  const rawNoise = new Float64Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const u1 = Math.max(1e-12, prng.next());
    const u2 = prng.next();
    rawNoise[i] = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * sigma;
  }

  for (let n = 0; n < outLen; n++) {
    let nSum = 0;
    for (let k = 0; k < sps; k++) {
      const idx = n - k;
      if (idx >= 0) {
        nSum += rawNoise[idx] * pulse[sps - 1 - k];
      }
    }
    mfNoisy[n] = mfClean[n] + nSum;
  }

  return {
    tNormalized,
    txPulse,
    mfClean,
    mfNoisy,
    sampleIndex: sps - 1,
  };
}
