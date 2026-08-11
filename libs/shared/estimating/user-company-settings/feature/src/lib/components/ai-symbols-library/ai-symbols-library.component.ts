import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import {
  AISymbol,
  AISymbolCategory,
  AISymbolClass,
  allAutocountCategories,
  PatternSymbolCategory,
} from '@hcworkspace/shared/estimating/autocount/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepEditableFieldComponent } from '@hcworkspace/shared/user-interface/mep-editable-field';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { featureScopeName } from '../../transloco.scope';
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ai-symbols-library.component.scss',
})
export class AISymbolsLibraryComponent {
  private readonly autocountApi = inject(AutocountApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly dialogService: MepDialogService = inject(MepDialogService);

  @ViewChild('moveMenuContainer') moveMenuContainer?: ElementRef<HTMLElement>;

  readonly deletedAISymbolIds = signal(new Set<string>());
  readonly hasSymbolsChanges = computed(() => this.deletedAISymbolIds().size > 0);
  isMoveMenuOpen = false;

  readonly categoryOptions: { label: string; value: PatternSymbolCategory }[] = allAutocountCategories
    .map((category) => ({
      label: this.getCategoryLabel(category),
      value: category,
    }))
    .sort((left, right) => left.label.localeCompare(right.label));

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
      const newOption: { label: string; value: PatternSymbolCategory; disabled: boolean } = {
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

  readonly canDeleteSelectedClasses = computed(() => {
    return this.getCheckedClasses().length > 0;
  });

  editingClass: AISymbolClass | null = null;

  readonly isMergeClassesPopupVisible = signal(false);

  constructor() {
    this.autocountApi.loadAISymbols();

    effect(() => {
      const aiSymbolsWithCategoryLabel = this.autocountApi.AISymbols().map((sb) => ({
        ...sb,
        categoryLabel: this.getCategoryLabel(sb.category),
      }));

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

  moveSelectedClassesToCategory(category: PatternSymbolCategory): void {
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

  private getCategoryLabel(category: PatternSymbolCategory): string {
    return this.translocoService.translate(category ? `autoCount.categories.${category}` : 'autoCount.uncategorized');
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

  deleteSelectedClasses() {
    const selectedClasses = this.getCheckedClasses();
    const selectedSymbolIds = selectedClasses.flatMap((symbolClass) => symbolClass.symbols.map((symbol) => symbol.id));

    if (selectedSymbolIds.length === 0) {
      return;
    }

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${featureScopeName}.symbolsLibrary.deleteClasses.title`),
      message: this.translocoService.translate(`${featureScopeName}.symbolsLibrary.deleteClasses.description`),
      primaryButtonText: this.translocoService.translate(`${featureScopeName}.symbolsLibrary.deleteClasses.delete`),
      secondaryButtonText: this.translocoService.translate(`${featureScopeName}.symbolsLibrary.deleteClasses.cancel`),
      dialogWidth: '448px',
      useInnerHTML: true,
      wrapperClass: 'ai-symbols-delete-items-dialog',
    });
    const deleteDialog = this.dialogService.deleteConfirmation(dialogOptions);

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        const editingClassIsBeingDeleted =
          this.editingClass &&
          selectedClasses.some((sc) => {
            return sc.category === this.editingClass.category && sc.name === this.editingClass.name;
          });

        if (editingClassIsBeingDeleted) {
          this.editingClass = null; // close editing if open
        }

        this.autocountApi.deleteAISymbols(selectedSymbolIds);
      }
    });
  }
}
