import { describe, it, expect } from 'vitest';
import { PROAKIS_CHAPTERS, getDefaultParamsForChapter } from '../src/curriculum';
import { inspectSignalNode } from '../src/core/signal-chain';
import { generateChapterPythonCode } from '../src/export/python-exporter';
import { ModulationType } from '../src/core/types';

describe('Proakis 5th Edition 16-Chapter Curriculum & Probes', () => {
  it('covers all 16 chapters sequentially from 1 to 16 with bilingual content & formulas', () => {
    expect(PROAKIS_CHAPTERS.length).toBe(16);
    PROAKIS_CHAPTERS.forEach((ch, idx) => {
      expect(ch.chapterNumber).toBe(idx + 1);
      expect(ch.title.fa.length).toBeGreaterThan(3);
      expect(ch.title.en.length).toBeGreaterThan(3);
      expect(ch.formulas.length).toBeGreaterThanOrEqual(1);
      expect(ch.signalChain.length).toBeGreaterThanOrEqual(1);
      expect(ch.controls.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('produces valid signal probe snapshots for every node in every chapter', () => {
    for (const ch of PROAKIS_CHAPTERS) {
      const params = getDefaultParamsForChapter(ch);
      for (const node of ch.signalChain) {
        const snap = inspectSignalNode(ch.chapterNumber, node.id, params);
        expect(snap.metrics.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('generates chapter-specific Python scripts across chapters', () => {
    const baseCfg = {
      modulation: ModulationType.QPSK,
      snrMin: 0,
      snrMax: 10,
      snrStep: 1,
      symbolCount: 10000,
    };
    expect(generateChapterPythonCode(5, baseCfg)).toContain('Costas');
    expect(generateChapterPythonCode(9, baseCfg, { rolloff: 0.35 })).toContain('Raised Cosine');
    expect(generateChapterPythonCode(16, baseCfg)).toContain('ALOHA');
  });
});
