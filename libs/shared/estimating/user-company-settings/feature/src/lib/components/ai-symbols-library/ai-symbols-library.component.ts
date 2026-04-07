import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AISymbol,
  AISymbolByName,
  AISymbolsByCategory,
  AutocountAICategory,
} from '@hcworkspace/shared/estimating/autocount/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { HighlightPipe } from './highlight.pipe';

@Component({
  selector: 'mep-ai-symbols-library',
  imports: [CommonModule, TranslocoModule, HighlightPipe, DxTooltipModule],
  templateUrl: './ai-symbols-library.component.html',
  styleUrl: './ai-symbols-library.component.scss',
})
export class AISymbolsLibraryComponent {
  readonly autocountApi = inject(AutocountApi);
  readonly translocoService = inject(TranslocoService);
  aiSymbolsByCategory: AISymbolsByCategory[] = [];
  selectedSymbolsByName: AISymbolByName | null = null;
  deletedAISymbolIds = signal(new Set<string>());
  hasSymbolsChanges = computed(() => this.deletedAISymbolIds().size > 0);

  readonly searchText = signal('');
  private readonly _aiSymbolsByCategorySignal = signal<AISymbolsByCategory[]>([]);

  readonly filteredAiSymbolsByCategory = computed(() => {
    const search = this.searchText().toLowerCase().trim();
    if (!search) return this._aiSymbolsByCategorySignal();

    return this._aiSymbolsByCategorySignal()
      .map((category) => {
        const categoryMatches = category.categoryLabel.toLowerCase().includes(search);
        const filteredSymbols = category.symbolsByName.filter(
          (s) => categoryMatches || s.name.toLowerCase().includes(search)
        );
        return filteredSymbols.length > 0 ? { ...category, symbolsByName: filteredSymbols } : null;
      })
      .filter((c): c is AISymbolsByCategory => c !== null);
  });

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

  startEditing(symbolClass: AISymbolByName): void {
    this.selectedSymbolsByName = symbolClass;
    this.deletedAISymbolIds.set(new Set<string>());
  }

  cancelEditing(): void {
    this.selectedSymbolsByName = null;
    this.deletedAISymbolIds.set(new Set<string>());
  }

  saveChanges(): void {
    if (!this.selectedSymbolsByName) {
      return;
    }

    if (!this.hasSymbolsChanges()) {
      return;
    }

    // save changes
    this.autocountApi.deleteAISymbols(Array.from(this.deletedAISymbolIds()));

    this.deletedAISymbolIds.set(new Set<string>());
    this.selectedSymbolsByName = null;
  }

  deleteAISymbol(symbolId: string): void {
    this.deletedAISymbolIds.update((ids) => {
      const newSet = new Set(ids);

      newSet.add(symbolId);
      return newSet;
    });
  }

  groupAISymbols(aiSymbols: (AISymbol & { categoryLabel: string })[]) {
    const sortCollator = new Intl.Collator(this.translocoService.getActiveLang(), {
      usage: 'sort',
      ignorePunctuation: true,
      sensitivity: 'base',
      numeric: true,
    });

    const sortedSymbols = aiSymbols.sort((left, right) => {
      const categoryComparison = sortCollator.compare(left.categoryLabel, right.categoryLabel);

      if (categoryComparison !== 0) {
        return categoryComparison;
      }

      return sortCollator.compare(left.name, right.name);
    });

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

    this._aiSymbolsByCategorySignal.set(this.aiSymbolsByCategory);
  }

  clearSearch() {
    this.searchText.set('');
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
}
