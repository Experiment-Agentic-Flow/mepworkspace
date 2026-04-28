import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AISymbol,
  AISymbolCategory,
  AISymbolClass,
  AutocountAICategory,
} from '@hcworkspace/shared/estimating/autocount/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { MepEditableFieldComponent } from '@hcworkspace/shared/user-interface/mep-editable-field';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { AiSymbolsMergeClassesPopupComponent } from './ai-symbols-merge-classes-popup/ai-symbols-merge-classes-popup.component';
import { HighlightPipe } from './highlight.pipe';

@Component({
  selector: 'mep-ai-symbols-library',
  imports: [
    CommonModule,
    TranslocoModule,
    HighlightPipe,
    DxTooltipModule,
    MepEditableFieldComponent,
    AiSymbolsMergeClassesPopupComponent,
  ],
  templateUrl: './ai-symbols-library.component.html',
  styleUrl: './ai-symbols-library.component.scss',
})
export class AISymbolsLibraryComponent {
  readonly autocountApi = inject(AutocountApi);
  readonly translocoService = inject(TranslocoService);
  @ViewChild('moveMenuContainer') moveMenuContainer?: ElementRef<HTMLElement>;
  readonly deletedAISymbolIds = signal(new Set<string>());
  readonly hasSymbolsChanges = computed(() => this.deletedAISymbolIds().size > 0);
  isMoveMenuOpen = false;

  readonly categoryOptions: { label: string; value: AutocountAICategory | ScheduleCategory }[] = [
    { label: this.getCategoryLabel(ScheduleCategory.ConduitsAndRaceways), value: ScheduleCategory.ConduitsAndRaceways },
    { label: this.getCategoryLabel(AutocountAICategory.LightingFixtures), value: AutocountAICategory.LightingFixtures },
    {
      label: this.getCategoryLabel(AutocountAICategory.OutletsAndReceptacles),
      value: AutocountAICategory.OutletsAndReceptacles,
    },
    {
      label: this.getCategoryLabel(AutocountAICategory.SwitchesAndSensors),
      value: AutocountAICategory.SwitchesAndSensors,
    },
    {
      label: this.getCategoryLabel(AutocountAICategory.MotorsAndControls),
      value: AutocountAICategory.MotorsAndControls,
    },
    {
      label: this.getCategoryLabel(AutocountAICategory.MotorizedAndHVACEquipment),
      value: AutocountAICategory.MotorizedAndHVACEquipment,
    },
    { label: this.getCategoryLabel(ScheduleCategory.Security), value: ScheduleCategory.Security },
    { label: this.getCategoryLabel(AutocountAICategory.FireAlarm), value: AutocountAICategory.FireAlarm },
    {
      label: this.getCategoryLabel(AutocountAICategory.PowerDistributionEquipment),
      value: AutocountAICategory.PowerDistributionEquipment,
    },
    { label: this.getCategoryLabel(AutocountAICategory.Communications), value: AutocountAICategory.Communications },
    { label: this.getCategoryLabel(ScheduleCategory.Pipes), value: ScheduleCategory.Pipes },
    { label: this.getCategoryLabel(ScheduleCategory.PipeFittings), value: ScheduleCategory.PipeFittings },
    { label: this.getCategoryLabel(ScheduleCategory.Ducts), value: ScheduleCategory.Ducts },
    { label: this.getCategoryLabel(ScheduleCategory.DuctFittings), value: ScheduleCategory.DuctFittings },
    { label: this.getCategoryLabel(ScheduleCategory.Valves), value: ScheduleCategory.Valves },
    { label: this.getCategoryLabel(ScheduleCategory.Dampers), value: ScheduleCategory.Dampers },
    { label: this.getCategoryLabel(ScheduleCategory.TrapsAndDrains), value: ScheduleCategory.TrapsAndDrains },
    { label: this.getCategoryLabel(ScheduleCategory.ControlsAndSensors), value: ScheduleCategory.ControlsAndSensors },
    { label: this.getCategoryLabel(ScheduleCategory.PlumbingFixtures), value: ScheduleCategory.PlumbingFixtures },
    { label: this.getCategoryLabel(ScheduleCategory.TerminalUnits), value: ScheduleCategory.TerminalUnits },
    {
      label: this.getCategoryLabel(ScheduleCategory.FireProtectionSystems),
      value: ScheduleCategory.FireProtectionSystems,
    },
    { label: this.getCategoryLabel(ScheduleCategory.MechanicalEquipment), value: ScheduleCategory.MechanicalEquipment },
    { label: this.getCategoryLabel(ScheduleCategory.TanksAndStorage), value: ScheduleCategory.TanksAndStorage },
    { label: this.getCategoryLabel(ScheduleCategory.Insulation), value: ScheduleCategory.Insulation },
  ].sort((left, right) => left.label.localeCompare(right.label));

  readonly searchText = signal('');
  private readonly _aiSymbolsByCategorySignal = signal<AISymbolCategory[]>([]);

  readonly filteredAiSymbolCategories = computed(() => {
    const search = this.searchText().toLowerCase().trim();
    if (!search) return this._aiSymbolsByCategorySignal();

    return this._aiSymbolsByCategorySignal()
      .map((category) => {
        const categoryMatches = category.categoryLabel.toLowerCase().includes(search);
        const filteredSymbols = category.classes.filter(
          (s) => categoryMatches || s.name.toLowerCase().includes(search)
        );
        return filteredSymbols.length > 0 ? { ...category, classes: filteredSymbols } : null;
      })
      .filter((c): c is AISymbolCategory => c !== null);
  });

  readonly getCheckedClasses = computed(() => {
    return this.filteredAiSymbolCategories()
      .flatMap((category) => category.classes)
      .filter((symbolClass) => !!symbolClass.checked);
  });

  readonly moveCategoryOptions = computed(() => {
    const selectedClasses = this.getCheckedClasses();
    const selectedCategories = new Set(
      selectedClasses.map((symbolClass) => symbolClass.symbols[0].category) // all symbols in a class share the same category, so we can just check the first one
    );

    return this.categoryOptions.map((option) => {
      const newOption: { label: string; value: AutocountAICategory | ScheduleCategory; disabled: boolean } = {
        ...option,
        disabled: selectedCategories.has(option.value),
      };

      return newOption;
    });
  });

  readonly canMoveSelectedClasses = computed(() => {
    return this.getCheckedClasses().length > 0;
  });

  readonly canMergeSelectedClasses = computed(() => {
    const selectedClasses = this.getCheckedClasses();
    const hasSelectedMultipleCategories = new Set(selectedClasses.map((c) => c.category)).size > 1;

    if (hasSelectedMultipleCategories) {
      return false;
    }

    return selectedClasses.length > 1;
  });

  editingClass: AISymbolClass | null = null;

  readonly isMergeClassesPopupVisible = signal(false);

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

  startEditClass(symbolClass: AISymbolClass): void {
    this.editingClass = symbolClass;
    this.deletedAISymbolIds.set(new Set<string>());
  }

  cancelEditClass(): void {
    this.editingClass = null;
    this.deletedAISymbolIds.set(new Set<string>());
  }

  saveChanges(): void {
    if (!this.editingClass) {
      return;
    }

    if (!this.hasSymbolsChanges()) {
      return;
    }

    // save changes
    this.autocountApi.deleteAISymbols(Array.from(this.deletedAISymbolIds()));

    this.deletedAISymbolIds.set(new Set<string>());
    this.editingClass = null;
  }

  deleteAISymbol(symbolId: string): void {
    this.deletedAISymbolIds.update((ids) => {
      const newSet = new Set(ids);

      newSet.add(symbolId);
      return newSet;
    });
  }

  private groupAISymbols(aiSymbols: (AISymbol & { categoryLabel: string })[]) {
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

    const aiSymbolCategories = sortedSymbols.reduce((acc, symbol) => {
      const category = acc.find((c) => c.category === symbol.category);

      if (category) {
        const symbolByName = category.classes.find((s) => s.name === symbol.name);
        if (symbolByName) {
          symbolByName.symbols.push(symbol);
        } else {
          category.classes.push({ category: symbol.category, name: symbol.name, symbols: [symbol] });
        }
      } else {
        acc.push({
          category: symbol.category,
          categoryLabel: symbol.categoryLabel,
          classes: [{ category: symbol.category, name: symbol.name, symbols: [symbol] }],
        });
      }
      return acc;
    }, [] as AISymbolCategory[]);

    if (this.editingClass) {
      const foundClass = aiSymbolCategories
        .flatMap((c) => c.classes)
        .find((sc) => sc.name === this.editingClass?.name && sc.category === this.editingClass?.category);

      if (foundClass) {
        this.editingClass = foundClass;
      }
    }

    this._aiSymbolsByCategorySignal.set(aiSymbolCategories);
  }

  clearSearch() {
    this.searchText.set('');
  }

  checkClass(symbolClass: AISymbolClass): void {
    const checked = !symbolClass.checked;

    this._aiSymbolsByCategorySignal.update((categories) => {
      return categories.map((category) => ({
        ...category,
        classes: category.classes.map((sc) => {
          if (sc.name === symbolClass.name && sc.category === symbolClass.category) {
            return { ...sc, checked };
          }
          return sc;
        }),
      }));
    });
  }

  toggleMoveMenu(): void {
    if (!this.canMoveSelectedClasses()) {
      this.isMoveMenuOpen = false;
      return;
    }

    this.isMoveMenuOpen = !this.isMoveMenuOpen;
  }

  moveSelectedClassesToCategory(category: AutocountAICategory | ScheduleCategory): void {
    const selectedClasses = this.getCheckedClasses();
    const selectedSymbolIds = selectedClasses.flatMap((symbolClass) => symbolClass.symbols.map((symbol) => symbol.id));

    if (selectedSymbolIds.length === 0) {
      this.closeMoveMenu();
      return;
    }

    this.autocountApi.patchAISymbols({
      symbolsIds: selectedSymbolIds,
      category,
    });

    this.closeMoveMenu();
  }

  private closeMoveMenu(): void {
    this.isMoveMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isMoveMenuOpen) {
      return;
    }

    const clickTarget = event.target as Node | null;
    const moveMenuElement = this.moveMenuContainer?.nativeElement;

    if (!moveMenuElement || !clickTarget || !moveMenuElement.contains(clickTarget)) {
      this.closeMoveMenu();
    }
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

  onSaveClassName(newName: string) {
    if (!this.editingClass) {
      return;
    }

    const trimmedName = newName.trim();

    if (trimmedName !== this.editingClass.name) {
      const symbolIds = this.editingClass.symbols.map((s) => s.id);
      this.autocountApi.patchAISymbols({
        symbolsIds: symbolIds,
        name: trimmedName,
      });

      this.editingClass.name = trimmedName;
    }
  }
}
