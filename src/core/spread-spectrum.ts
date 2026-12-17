// src/core/spread-spectrum.ts

export interface MSequenceResult {
  sequence: Int8Array; // +1 / -1 chips
  length: number;
  lags: Float64Array;
  autocorrelation: Float64Array;
}

/**
 * Maximal-Length PN Sequence (m-sequence) via LFSR (Proakis §12.2-5)
 * Supports degree m in {3, 4, 5, 6} -> Lc = 2^m - 1
 */
export function generateMSequence(degree: 3 | 4 | 5 | 6 = 4): MSequenceResult {
  // Primitive polynomials (tap positions)
  const tapsMap: Record<3 | 4 | 5 | 6, number[]> = {
    3: [3, 1],
    4: [4, 1],
    5: [5, 2],
    6: [6, 1],
  };
  const taps = tapsMap[degree];
  const length = (1 << degree) - 1;
  const reg = new Uint8Array(degree);
  reg[0] = 1; // non-zero initial state

  const sequence = new Int8Array(length);
  for (let i = 0; i < length; i++) {
    sequence[i] = reg[degree - 1] === 1 ? -1 : 1;
    let feedback = 0;
    for (const tap of taps) {
      feedback ^= reg[tap - 1];
    }
    for (let j = degree - 1; j > 0; j--) {
      reg[j] = reg[j - 1];
    }
    reg[0] = feedback;
  }

  const maxLag = length;
  const numLags = 2 * maxLag + 1;
  const lags = new Float64Array(numLags);
  const autocorrelation = new Float64Array(numLags);

  for (let li = 0; li < numLags; li++) {
    const lag = li - maxLag;
    lags[li] = lag;
    let sum = 0;
    for (let n = 0; n < length; n++) {
      const shifted = ((n - lag) % length + length) % length;
      sum += sequence[n] * sequence[shifted];
    }
    autocorrelation[li] = sum; // R[0] = Lc, R[k != 0] = -1
  }

  return { sequence, length, lags, autocorrelation };
}

export interface DsssJammerResult {
  processingGainDb: number;
  jammerSuppressionRatio: number;
  snirDb: number;
  dataWave: Float64Array;
  spreadWave: Float64Array;
  despreadWave: Float64Array;
}

/**
 * Direct-Sequence Spread Spectrum Jammer Rejection (Proakis §12.2-3 & 12.2-4)
 */
export function simulateDsssJammer(
  degree: 3 | 4 | 5 | 6,
  jammerToSignalDb: number,
  bits: number[] = [1, 0, 1, 1]
): DsssJammerResult {
  const { sequence, length: Lc } = generateMSequence(degree);
  const totalChips = bits.length * Lc;
  const dataWave = new Float64Array(totalChips);
  const spreadWave = new Float64Array(totalChips);
  const despreadWave = new Float64Array(totalChips);

  const jOverS = Math.pow(10, jammerToSignalDb / 10);
  const jammerAmp = Math.sqrt(2 * jOverS);

  let despreadEnergy = 0;
  let residualJammerSum = 0;

  for (let b = 0; b < bits.length; b++) {
    const d = bits[b] === 1 ? 1 : -1;
    let bitAccum = 0;
    for (let c = 0; c < Lc; c++) {
      const idx = b * Lc + c;
      const chip = sequence[c];
      dataWave[idx] = d;
      const tx = d * chip;
      const jammer = jammerAmp * Math.cos(0.37 * idx + 0.4);
      spreadWave[idx] = tx + jammer;
      const despread = spreadWave[idx] * chip;
      despreadWave[idx] = despread;
      bitAccum += despread;
    }
    const avg = bitAccum / Lc;
    despreadEnergy += avg * avg;
    residualJammerSum += Math.pow(avg - d, 2);
  }

  const processingGainDb = 10 * Math.log10(Lc);
  const snirLin = despreadEnergy / Math.max(1e-9, residualJammerSum);

  return {
    processingGainDb,
    jammerSuppressionRatio: Lc,
    snirDb: 10 * Math.log10(snirLin),
    dataWave,
    spreadWave,
    despreadWave,
  };
}
