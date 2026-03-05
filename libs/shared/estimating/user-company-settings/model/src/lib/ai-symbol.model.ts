export interface AISymbol {
  id: string;
  category: string; // we must add translations for this in the future because the category must be translated and then we will keep the key of category
  checked?: boolean;
  name: string;
  iconUrl: string;
}

export interface AISymbolsByCategory {
  name: string; // it is the same with category from AISymbol
  symbols: AISymbol[];
}
