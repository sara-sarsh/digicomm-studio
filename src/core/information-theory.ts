// src/core/information-theory.ts

export interface HuffmanSymbol {
  symbol: string;
  probability: number;
  code: string;
}

export interface HuffmanResult {
  entropyBits: number;
  avgLengthBits: number;
  efficiency: number;
  codes: HuffmanSymbol[];
}

/**
 * Source Entropy & Huffman Coding (Proakis §6.2–6.3)
 */
export function computeEntropyAndHuffman(probabilities: number[]): HuffmanResult {
  const sum = probabilities.reduce((acc, p) => acc + Math.max(0, p), 0) || 1;
  const normalized = probabilities.map((p) => Math.max(0, p) / sum);

  let entropyBits = 0;
  for (const p of normalized) {
    if (p > 1e-12) {
      entropyBits -= p * Math.log2(p);
    }
  }

  interface Node {
    prob: number;
    idx?: number;
    left?: Node;
    right?: Node;
  }

  let nodes: Node[] = normalized.map((p, idx) => ({ prob: p, idx }));
  if (nodes.length === 1) {
    return {
      entropyBits: 0,
      avgLengthBits: 1,
      efficiency: 0,
      codes: [{ symbol: 'S0', probability: 1, code: '0' }],
    };
  }

  while (nodes.length > 1) {
    nodes.sort((a, b) => a.prob - b.prob);
    const left = nodes.shift()!;
    const right = nodes.shift()!;
    nodes.push({ prob: left.prob + right.prob, left, right });
  }

  const codeMap = new Map<number, string>();
  const traverse = (node: Node, prefix: string) => {
    if (node.idx !== undefined) {
      codeMap.set(node.idx, prefix || '0');
      return;
    }
    if (node.left) traverse(node.left, prefix + '0');
    if (node.right) traverse(node.right, prefix + '1');
  };
  traverse(nodes[0], '');

  const codes: HuffmanSymbol[] = normalized.map((p, idx) => ({
    symbol: `S${idx + 1}`,
    probability: p,
    code: codeMap.get(idx) || '0',
  }));

  let avgLengthBits = 0;
  for (const c of codes) {
    avgLengthBits += c.probability * c.code.length;
  }

  return {
    entropyBits,
    avgLengthBits,
    efficiency: avgLengthBits > 0 ? entropyBits / avgLengthBits : 1,
    codes,
  };
}

export interface ShannonTradeoffResult {
  ebNoDb: Float64Array;
  spectralEfficiency: Float64Array; // R/W = log2(1 + SNR)
  shannonLimitDb: number;           // 10*log10(ln 2) ≈ -1.59 dB
}

/**
 * Bandwidth-Power Efficiency Tradeoff & Shannon Limit (Proakis §6.5-2)
 * SNR = (Eb/N0) * (R/W) => R/W = log2(1 + (Eb/N0)*(R/W))
 */
export function computeShannonTradeoff(points: number = 80): ShannonTradeoffResult {
  const ebNoDb = new Float64Array(points);
  const spectralEfficiency = new Float64Array(points);

  for (let i = 0; i < points; i++) {
    // Sweep spectral efficiency eta from 0.05 to 10 bits/s/Hz
    const eta = 0.05 + (i / (points - 1)) * 9.95;
    spectralEfficiency[i] = eta;
    const ebNoLin = (Math.pow(2, eta) - 1) / eta;
    ebNoDb[i] = 10 * Math.log10(ebNoLin);
  }

  return {
    ebNoDb,
    spectralEfficiency,
    shannonLimitDb: 10 * Math.log10(Math.LN2), // -1.5917 dB
  };
}

export function computeBscCapacity(crossoverProb: number): number {
  const p = Math.min(1, Math.max(0, crossoverProb));
  if (p === 0 || p === 1) return 1;
  const h2 = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p);
  return Math.max(0, 1 - h2);
}

export interface FadingCapacityCurve {
  snrDb: Float64Array;
  awgnCapacity: Float64Array;
  ergodicRayleighCapacity: Float64Array;
  outageProbability: Float64Array;
}

/**
 * Ergodic Capacity & Outage Probability in Rayleigh Fading (Proakis §14.2)
 */
export function computeFadingCapacityAndOutage(
  targetRateBpsHz: number = 1.0,
  snrMinDb: number = -5,
  snrMaxDb: number = 25,
  points: number = 61
): FadingCapacityCurve {
  const snrDb = new Float64Array(points);
  const awgnCapacity = new Float64Array(points);
  const ergodicRayleighCapacity = new Float64Array(points);
  const outageProbability = new Float64Array(points);

  // Numerical integration via Gauss-like fine exponential grid for E[log2(1 + gamma * |h|^2)]
  const M = 80;
  for (let i = 0; i < points; i++) {
    const db = snrMinDb + (i / (points - 1)) * (snrMaxDb - snrMinDb);
    snrDb[i] = db;
    const gamma = Math.pow(10, db / 10);

    awgnCapacity[i] = Math.log2(1 + gamma);

    let ergSum = 0;
    const maxU = 12;
    const du = maxU / M;
    for (let j = 0; j < M; j++) {
      const u = (j + 0.5) * du; // u = |h|^2 ~ Exp(1)
      ergSum += Math.log2(1 + gamma * u) * Math.exp(-u) * du;
    }
    ergodicRayleighCapacity[i] = ergSum;

    const thresh = Math.pow(2, targetRateBpsHz) - 1;
    outageProbability[i] = 1 - Math.exp(-thresh / Math.max(1e-9, gamma));
  }

  return {
    snrDb,
    awgnCapacity,
    ergodicRayleighCapacity,
    outageProbability,
  };
}

/**
 * Block Interleaver (Proakis §14.4-1): breaks burst errors into isolated errors
 */
export function blockInterleave<T>(input: T[], rows: number, cols: number): T[] {
  const total = rows * cols;
  const padded = input.slice(0, total);
  const out: T[] = new Array(padded.length);
  let k = 0;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const idx = r * cols + c;
      if (idx < padded.length) {
        out[k++] = padded[idx];
      }
    }
  }
  return out;
}
