import { describe, it, expect } from 'vitest';
import {
  computeEntropyAndHuffman,
  computeShannonTradeoff,
  computeBscCapacity,
  computeFadingCapacityAndOutage,
  blockInterleave,
} from '../src/core/information-theory';

describe('Information Theory & Fading Capacity (Proakis Ch. 6 & 14)', () => {
  it('Huffman coding satisfies Shannon source coding theorem H(X) <= L_bar < H(X) + 1', () => {
    const res = computeEntropyAndHuffman([0.5, 0.25, 0.125, 0.125]);
    expect(res.entropyBits).toBeCloseTo(1.75, 6);
    expect(res.avgLengthBits).toBeCloseTo(1.75, 6);
    expect(res.efficiency).toBeCloseTo(1.0, 6);
  });

  it('Shannon limit approaches 10*log10(ln 2) ≈ -1.59 dB as spectral efficiency -> 0', () => {
    const sh = computeShannonTradeoff(80);
    expect(sh.shannonLimitDb).toBeCloseTo(-1.5917, 3);
    expect(sh.ebNoDb[0]).toBeGreaterThan(sh.shannonLimitDb);
    expect(sh.ebNoDb[0]).toBeLessThan(-1.3);
  });

  it('BSC capacity is 1 at p=0 and 0 at p=0.5', () => {
    expect(computeBscCapacity(0)).toBeCloseTo(1, 9);
    expect(computeBscCapacity(0.5)).toBeCloseTo(0, 9);
  });

  it('Ergodic Rayleigh capacity is strictly less than AWGN capacity at positive SNR', () => {
    const fc = computeFadingCapacityAndOutage(1.0, 0, 20, 21);
    for (let i = 0; i < fc.snrDb.length; i++) {
      expect(fc.ergodicRayleighCapacity[i]).toBeLessThan(fc.awgnCapacity[i]);
    }
  });

  it('Block interleaver spreads consecutive burst elements across columns', () => {
    const out = blockInterleave([1, 2, 3, 4, 5, 6], 2, 3);
    expect(out).toEqual([1, 4, 2, 5, 3, 6]);
  });
});
