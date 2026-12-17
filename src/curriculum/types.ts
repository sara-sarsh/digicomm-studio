// src/curriculum/types.ts
import { BilingualText } from '../i18n/LanguageContext';
import { SimConfig } from '../core/types';

export type LabVisualizerKind =
  | 'ch01-system-chain'
  | 'ch02-signal-space'
  | 'ch03-modulation-psd'
  | 'ch04-awgn-matched'
  | 'ch05-synchronization'
  | 'ch06-information-theory'
  | 'ch07-linear-block'
  | 'ch08-trellis-viterbi'
  | 'ch09-nyquist-eye'
  | 'ch10-adaptive-eq'
  | 'ch11-ofdm-waterfill'
  | 'ch12-spread-spectrum'
  | 'ch13-fading-diversity'
  | 'ch14-fading-capacity'
  | 'ch15-mimo-svd'
  | 'ch16-multiuser-mac';

export type ProbeViewKind = 'bits' | 'waveform' | 'spectrum' | 'constellation' | 'matrix';

export interface ProakisReference {
  chapter: number;
  sections: string;
  pages: string;
}

export interface SignalNodeSpec {
  id: string;
  label: BilingualText;
  role: 'tx' | 'channel' | 'rx';
  description: BilingualText;
  probeView: ProbeViewKind;
}

export interface FormulaCard {
  title: BilingualText;
  latex: string;
  explanation: BilingualText;
  equationRef: string;
}

export interface LabPreset {
  id: string;
  title: BilingualText;
  description: BilingualText;
  params: Record<string, number | string | boolean>;
  highlightNodeId?: string;
}

export type LabControlSpec =
  | {
      type: 'range';
      key: string;
      label: BilingualText;
      min: number;
      max: number;
      step: number;
      unit?: string;
      defaultValue: number;
    }
  | {
      type: 'select';
      key: string;
      label: BilingualText;
      options: Array<{ value: string; label: BilingualText }>;
      defaultValue: string;
    }
  | {
      type: 'toggle';
      key: string;
      label: BilingualText;
      defaultValue: boolean;
    };

export interface ChapterModule {
  id: string;
  chapterNumber: number;
  part: 1 | 2 | 3 | 4;
  title: BilingualText;
  subtitle: BilingualText;
  reference: ProakisReference;
  overview: BilingualText;
  intuition: BilingualText[];
  formulas: FormulaCard[];
  signalChain: SignalNodeSpec[];
  labMode: LabVisualizerKind;
  controls: LabControlSpec[];
  presets: LabPreset[];
  monteCarloSimType?: SimConfig['simType'];
}

export const BOOK_PARTS: Array<{
  part: 1 | 2 | 3 | 4;
  title: BilingualText;
}> = [
  {
    part: 1,
    title: {
      fa: 'بخش ۱: مبانی، مدولاسیون و گیرنده بهینه (فصول ۱ تا ۵)',
      en: 'Part I: Foundations, Modulation & Optimal Receivers (Ch. 1–5)',
    },
  },
  {
    part: 2,
    title: {
      fa: 'بخش ۲: نظریه اطلاعات و کدگذاری کانال (فصول ۶ تا ۸)',
      en: 'Part II: Information Theory & Channel Coding (Ch. 6–8)',
    },
  },
  {
    part: 3,
    title: {
      fa: 'بخش ۳: کانال باند محدود، OFDM و طیف گسترده (فصول ۹ تا ۱۲)',
      en: 'Part III: Band-Limited Channels, OFDM & Spread Spectrum (Ch. 9–12)',
    },
  },
  {
    part: 4,
    title: {
      fa: 'بخش ۴: محوشدگی، MIMO و مخابرات چندکاربره (فصول ۱۳ تا ۱۶)',
      en: 'Part IV: Fading Channels, MIMO & Multiuser Systems (Ch. 13–16)',
    },
  },
];
