import { CommonModule } from '@angular/common';
import { Component, inject, Injectable } from '@angular/core';
import { AISymbol, AISymbolsByCategory } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { sortBy } from 'lodash';

@Component({
  selector: 'mep-ai-symbols-library',
  imports: [CommonModule],
  templateUrl: './ai-symbols-library.component.html',
  styleUrl: './ai-symbols-library.component.scss',
})
export class AISymbolsLibraryComponent {
  readonly aiSymbolService = inject(AISymbolService);
  aiSymbolsByCategory: AISymbolsByCategory[] = [];

  ngOnInit() {
    this.loadAISymbols();
  }

  loadAISymbols() {
    const aiSymbols = this.aiSymbolService.getAISymbols();
    const sortedSymbols = sortBy(aiSymbols, [
      (doc) => this.padNumbersWithZeros(doc.category),
      (doc) => this.padNumbersWithZeros(doc.name),
    ]);

    this.aiSymbolsByCategory = sortedSymbols.reduce((acc, symbol) => {
      const category = acc.find((c) => c.name === symbol.category);
      if (category) {
        category.symbols.push(symbol);
      } else {
        acc.push({ name: symbol.category, symbols: [symbol] });
      }
      return acc;
    }, [] as AISymbolsByCategory[]);
  }

  /**
   * Pads numbers in a string with leading zeros to ensure proper sorting.
   * For example, "Symbol 2" becomes "Symbol 0000002", which allows it to be sorted correctly with "Symbol 10".
   * @param value The input string that may contain numbers.
   * @returns The modified string with numbers padded with zeros.
   */
  private padNumbersWithZeros = (value: string) => {
    const pad = value.replace(/\d+/g, (number) => number.padStart(7, '0'));
    return pad;
  };
}

@Injectable({
  providedIn: 'root',
})
class AISymbolService {
  getAISymbols(): AISymbol[] {
    // This method would typically make an HTTP request to fetch AI symbols from a backend API.
    // For demonstration purposes, we'll return a static list of AI symbols.
    return [
      {
        id: '1',
        category: 'Communications',
        name: 'Symbol 1',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '2',
        category: 'Communications',
        name: 'Symbol 2',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '3',
        category: 'Communications',
        name: 'Symbol 3',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '4',
        category: 'Receptacle & outlet',
        name: 'Symbol 4',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '5',
        category: 'Receptacle & outlet',
        name: 'Symbol 5',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '6',
        category: 'Receptacle & outlet',
        name: 'Symbol 6',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '7',
        category: 'Receptacle & outlet',
        name: 'Symbol 7',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '8',
        category: 'Communications',
        name: 'Symbol 8',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '9',
        category: 'Communications',
        name: 'Symbol 9',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '10',
        category: 'Communications',
        name: 'Symbol 10',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '11',
        category: 'Power distribution equipment',
        name: 'Symbol 11',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '12',
        category: 'Power distribution equipment',
        name: 'Symbol 12',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '13',
        category: 'Power distribution equipment',
        name: 'Symbol 13',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '14',
        category: 'Power distribution equipment',
        name: 'Symbol 14',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '15',
        category: 'Power distribution equipment',
        name: 'Symbol 15',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '16',
        category: 'Power distribution equipment',
        name: 'Symbol 16',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '17',
        category: 'Power distribution equipment',
        name: 'Symbol 17',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
      {
        id: '18',
        category: 'Power distribution equipment',
        name: 'Symbol 18',
        iconUrl: '/assets/shared/images/ai-symbol.png',
      },
    ];
  }
}
