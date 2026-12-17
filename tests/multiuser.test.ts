import { describe, it, expect } from 'vitest';
import {
  simulateCdmaNearFar,
  computeAlohaThroughput,
  computeMacCapacityRegion,
} from '../src/core/multiuser';

describe('Multiuser Communications (Proakis Ch. 16)', () => {
  it('Decorrelator and SIC outperform conventional MF under severe Near-Far interference', () => {
    const res = simulateCdmaNearFar(0.3, 10, 20, 21);
    const last = res.nearFarDb.length - 1; // 20 dB near-far ratio
    expect(res.decorrelatorBer[last]).toBeLessThan(res.mfBer[last]);
    expect(res.sicBer[last]).toBeLessThan(res.mfBer[last]);
  });

  it('Slotted ALOHA peaks near 1/e ≈ 0.368 at G=1 and Pure ALOHA near 1/(2e) ≈ 0.184 at G=0.5', () => {
    const aloha = computeAlohaThroughput(3.0, 301);
    const maxSlotted = Math.max(...Array.from(aloha.slottedAloha));
    const maxPure = Math.max(...Array.from(aloha.pureAloha));
    expect(maxSlotted).toBeCloseTo(1 / Math.E, 2);
    expect(maxPure).toBeCloseTo(1 / (2 * Math.E), 2);
  });

  it('MAC capacity region satisfies C1 + C2 >= Csum and corner points are valid', () => {
    const mac = computeMacCapacityRegion(10, 10);
    expect(mac.cSum).toBeLessThan(mac.c1Max + mac.c2Max);
    expect(mac.c1CornerA + mac.c2Max).toBeCloseTo(mac.cSum, 9);
  });
});
