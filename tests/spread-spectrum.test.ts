import { describe, it, expect } from 'vitest';
import { generateMSequence, simulateDsssJammer } from '../src/core/spread-spectrum';

describe('Spread Spectrum Signals (Proakis Ch. 12)', () => {
  it('m-sequence has two-valued periodic autocorrelation R[0]=Lc and R[k!=0]=-1', () => {
    const mseq = generateMSequence(4);
    expect(mseq.length).toBe(15);
    const mid = mseq.length; // lag = 0
    expect(mseq.autocorrelation[mid]).toBe(15);
    expect(mseq.autocorrelation[mid + 1]).toBe(-1);
    expect(mseq.autocorrelation[mid - 2]).toBe(-1);
  });

  it('DS-SS processing gain equals 10*log10(Lc) in dB', () => {
    const dsss = simulateDsssJammer(5, 6);
    expect(dsss.processingGainDb).toBeCloseTo(10 * Math.log10(31), 5);
  });
});
