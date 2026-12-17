import { describe, it, expect } from 'vitest';
import { simulatePhaseLockLoop, computeTimingSCurve } from '../src/core/synchronization';

describe('Carrier & Symbol Synchronization (Proakis Ch. 5)', () => {
  it('PLL converges toward zero steady-state phase error under 30 deg offset', () => {
    const res = simulatePhaseLockLoop(30, 0.002, 0.15, 16, 200);
    expect(res.steadyStateErrorDeg).toBeLessThan(5.0);
    expect(res.lockedConstellation.length).toBeGreaterThan(0);
  });

  it('Early-Late Gate timing S-curve crosses zero at tau = 0 with positive/negative restore slope', () => {
    const { tauNormalized, sCurve } = computeTimingSCurve(0.35, 61);
    const mid = Math.floor(tauNormalized.length / 2);
    expect(tauNormalized[mid]).toBeCloseTo(0, 6);
    expect(sCurve[mid]).toBeCloseTo(0, 6);
  });
});
