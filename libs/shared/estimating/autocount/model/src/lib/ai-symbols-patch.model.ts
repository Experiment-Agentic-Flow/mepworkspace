import { AISymbol } from './ai-symbol.model';

export interface AISymbolsPatch {
  symbolsIds: AISymbol['id'][];
  category?: AISymbol['category'];
  name?: AISymbol['name'];
}
