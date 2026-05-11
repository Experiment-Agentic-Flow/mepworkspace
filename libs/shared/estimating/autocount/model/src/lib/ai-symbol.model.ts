import { PatternSymbolCategory } from './pattern-symbol-category';

export interface AISymbol {
  id: string;
  category: PatternSymbolCategory;
  name: string;
  iconUrl: string;
}

export interface AISymbolClass {
  name: string;
  category: PatternSymbolCategory;
  checked?: boolean;
  symbols: AISymbol[];
}

export interface AISymbolCategory {
  category: PatternSymbolCategory;
  categoryLabel: string;
  classes: AISymbolClass[];
}
