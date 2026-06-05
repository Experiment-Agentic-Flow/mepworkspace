import { PatternSymbolCategory } from './pattern-symbol-category';

export interface AiScheduleItem {
  key: string;
  category: PatternSymbolCategory;
  linkedItemId?: string | null;
}
