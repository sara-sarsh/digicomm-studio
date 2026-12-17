import { describe, it, expect } from 'vitest';
import { PRACTICE_MODULES, SimTypeKey } from '../src/data/practice-modules';

describe('Practice Modules Data Integrity', () => {
  const expectedTypes: SimTypeKey[] = ['awgn', 'rayleigh', 'rician', 'ofdm', 'coded', 'mimo'];

  it('covers all 6 digital communication simulation types', () => {
    expect(Object.keys(PRACTICE_MODULES).sort()).toEqual([...expectedTypes].sort());
  });

  it('provides guided experiments and valid quiz questions for every module', () => {
    for (const key of expectedTypes) {
      const mod = PRACTICE_MODULES[key];
      expect(mod.simType).toBe(key);
      expect(mod.titleFa.length).toBeGreaterThan(5);
      expect(mod.coreIntuition.length).toBeGreaterThan(20);
      expect(mod.elevatorPitch.length).toBeGreaterThan(20);
      expect(mod.experiments.length).toBeGreaterThanOrEqual(2);
      expect(mod.questions.length).toBe(3);

      for (const exp of mod.experiments) {
        expect(exp.config.simType).toBe(key);
      }

      for (const q of mod.questions) {
        expect(q.options.length).toBe(4);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    }
  });
});
