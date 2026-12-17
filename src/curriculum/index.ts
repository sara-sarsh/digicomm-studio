// src/curriculum/index.ts
import { ChapterModule } from './types';
import { PART1_CHAPTERS } from './part1-fundamentals';
import { PART2_CHAPTERS } from './part2-info-coding';
import { PART3_CHAPTERS } from './part3-bandlimited-multicarrier';
import { PART4_CHAPTERS } from './part4-fading-mimo-multiuser';

export * from './types';

export const PROAKIS_CHAPTERS: ChapterModule[] = [
  ...PART1_CHAPTERS,
  ...PART2_CHAPTERS,
  ...PART3_CHAPTERS,
  ...PART4_CHAPTERS,
];

export function getChapterById(id: string): ChapterModule {
  return PROAKIS_CHAPTERS.find((c) => c.id === id) || PROAKIS_CHAPTERS[0];
}

export function getDefaultParamsForChapter(
  chapter: ChapterModule
): Record<string, number | string | boolean> {
  const params: Record<string, number | string | boolean> = {};
  for (const ctrl of chapter.controls) {
    params[ctrl.key] = ctrl.defaultValue;
  }
  return params;
}
