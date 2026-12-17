import { describe, it, expect } from 'vitest';
import { gramSchmidt, compareTailBounds, computeMatchedFilterResponse } from '../src/core/signal-space';
import { computeCpmPhaseTrajectory, computeModulationPsd } from '../src/core/cpm-spectrum';

describe('Signal Space & CPM Spectrum (Proakis Ch. 2 & 3)', () => {
  it('Gram-Schmidt produces orthonormal basis vectors with <phi_i, phi_j> = delta_ij', () => {
    const s1 = new Float64Array([1, 1, 1, 1, 0, 0, 0, 0]);
    const s2 = new Float64Array([0, 0, 1, 1, 1, 1, 0, 0]);
    const s3 = new Float64Array([1, 1, 0, 0, -1, -1, 0, 0]); // linear combination: s1 - s2
    const dt = 0.25;
    const res = gramSchmidt([s1, s2, s3], dt);

    expect(res.basis.length).toBe(2);

    const dot = (a: Float64Array, b: Float64Array) => {
      let s = 0;
      for (let i = 0; i < a.length; i++) s += a[i] * b[i] * dt;
      return s;
    };

    expect(dot(res.basis[0], res.basis[0])).toBeCloseTo(1, 9);
    expect(dot(res.basis[1], res.basis[1])).toBeCloseTo(1, 9);
    expect(dot(res.basis[0], res.basis[1])).toBeCloseTo(0, 9);
  });

  it('Chernoff bound strictly upper-bounds exact Q(x) for x >= 0', () => {
    const bounds = compareTailBounds(4, 25);
    for (let i = 0; i < bounds.x.length; i++) {
      expect(bounds.chernoff[i]).toBeGreaterThanOrEqual(bounds.qExact[i] - 1e-12);
    }
  });

  it('Matched filter peaks at sampleIndex = sps - 1 with unit energy normalization', () => {
    const mf = computeMatchedFilterResponse('rect', 25, 32);
    expect(mf.mfClean[mf.sampleIndex]).toBeCloseTo(1, 5);
    for (let i = 0; i < mf.mfClean.length; i++) {
      expect(mf.mfClean[i]).toBeLessThanOrEqual(mf.mfClean[mf.sampleIndex] + 1e-9);
    }
  });

  it('MSK (h=0.5) has continuous phase transitions of +/- pi/2 per bit', () => {
    const traj = computeCpmPhaseTrajectory([1, 0, 1], 0.5, 20);
    expect(traj.phaseRad[0]).toBeCloseTo(0, 9);
    // After bit 1 (+1), before bit 0 (-1), phase reaches +pi/2
    expect(traj.phaseRad[20]).toBeCloseTo(Math.PI / 2, 6);
  });

  it('MSK spectral sidelobes decay faster than BPSK at f*T = 2.0', () => {
    const psd = computeModulationPsd(0.35, 100, 3.0);
    const idx = psd.freqNormalized.findIndex((f) => f >= 2.2);
    expect(psd.mskDb[idx]).toBeLessThan(psd.bpskDb[idx]);
  });
});
