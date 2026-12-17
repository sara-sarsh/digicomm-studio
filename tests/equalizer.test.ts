import { describe, it, expect } from 'vitest';
import { generateEyeDiagram, simulateLmsEqualizer } from '../src/core/equalizer';

describe('Band-Limited Channels & Adaptive Equalization (Proakis Ch. 9 & 10)', () => {
  it('Nyquist Raised Cosine filter produces wide-open eye at high SNR without multipath ISI', () => {
    const eye = generateEyeDiagram(0.5, 30, 0, 30, 20);
    expect(eye.traces.length).toBeGreaterThan(10);
    expect(eye.eyeOpening).toBeGreaterThan(1.4);
  });

  it('Multipath ISI reduces vertical eye opening', () => {
    const clean = generateEyeDiagram(0.35, 25, 0, 30, 20);
    const isi = generateEyeDiagram(0.35, 25, 0.7, 30, 20);
    expect(isi.eyeOpening).toBeLessThan(clean.eyeOpening);
  });

  it('LMS adaptive equalizer converges and reduces MSE significantly', () => {
    const lms = simulateLmsEqualizer(0.05, 9, 0.45, 25, 240);
    const initialMse = lms.mseDb[0];
    const finalMse = lms.mseDb[lms.mseDb.length - 1];
    expect(finalMse).toBeLessThan(initialMse - 8);
  });
});
