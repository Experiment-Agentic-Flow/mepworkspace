import { PatternSymbolCategory } from './pattern-symbol-category';

export interface AIDetectionStatus {
  /**
   * PNG drawing URL.
   */
  drawingUrl: string;

  symbolCategories: PatternSymbolCategory[];

  /**
   * Stores unknown categories. May store schedule key values (e.g. "A1").
   */
  otherCategories: string[];
}
