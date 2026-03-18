import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AISymbol, AISymbolsByCategory, AutocountAICategory } from '@hcworkspace/shared/estimating/autocount/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { TranslocoService } from '@jsverse/transloco';
import { sortBy } from 'lodash';

@Component({
  selector: 'mep-ai-symbols-library',
  imports: [CommonModule],
  templateUrl: './ai-symbols-library.component.html',
  styleUrl: './ai-symbols-library.component.scss',
})
export class AISymbolsLibraryComponent {
  readonly autocountApi = inject(AutocountApi);
  readonly translocoService = inject(TranslocoService);
  aiSymbolsByCategory: AISymbolsByCategory[] = [];

  constructor() {
    this.autocountApi.loadAISymbols();

    effect(() => {
      const cloneAISymbols = this.autocountApi.AISymbols().map((sb) => ({ ...sb })); // create a clone for

      const aiSymbolsWithCategoryLabel: (AISymbol & { categoryLabel: string })[] = cloneAISymbols.map((sb) => {
        sb.category = sb.category || ScheduleCategory.Uncategorized;
        // SwitchesAndSensors and OutletsAndReceptacles have different enum values between ScheduleCategory and AutocountAICategory
        // Squash here for grouping purposes while maintaining compatibility with both enums
        if (sb.category === ScheduleCategory.SwitchesAndSensors) {
          sb.category = AutocountAICategory.SwitchesAndSensors;
        }

        if (sb.category === ScheduleCategory.OutletsAndReceptacles) {
          sb.category = AutocountAICategory.OutletsAndReceptacles;
        }

        const symbolWithCategoryLabel: AISymbol & { categoryLabel: string } = {
          ...sb,
          categoryLabel: this.getCategoryLabel(sb.category),
        };

        return symbolWithCategoryLabel;
      });

      this.groupAISymbols(aiSymbolsWithCategoryLabel);
    });
  }

  groupAISymbols(aiSymbols: (AISymbol & { categoryLabel: string })[]) {
    const sortedSymbols = sortBy(aiSymbols, [
      (doc) => this.padNumbersWithZeros(doc.categoryLabel),
      (doc) => this.padNumbersWithZeros(doc.name),
    ]);

    this.aiSymbolsByCategory = sortedSymbols.reduce((acc, symbol) => {
      const category = acc.find((c) => c.category === symbol.category);

      if (category) {
        const symbolByName = category.symbolsByName.find((s) => s.name === symbol.name);
        if (symbolByName) {
          symbolByName.symbols.push(symbol);
        } else {
          category.symbolsByName.push({ name: symbol.name, symbols: [symbol] });
        }
      } else {
        acc.push({
          category: symbol.category,
          categoryLabel: symbol.categoryLabel,
          symbolsByName: [{ name: symbol.name, symbols: [symbol] }],
        });
      }
      return acc;
    }, [] as AISymbolsByCategory[]);
  }

  private getCategoryLabel(category: AutocountAICategory | ScheduleCategory): string {
    const isAutocountAICategory = Object.values(AutocountAICategory).includes(category as AutocountAICategory);
    const isScheduleCategory = Object.values(ScheduleCategory).includes(category as ScheduleCategory);

    let translationKey = `autoCount.aiSymbol.${category}`;

    if (!isAutocountAICategory && isScheduleCategory) {
      translationKey = `autoCount.scheduleCategories.${category}`;
    }

    const translatedCategory = this.translocoService.translate(translationKey);
    return translatedCategory;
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
