import {
  AfterViewInit,
  Component,
  computed,
  effect,
  ElementRef,
  EventEmitter,
  HostBinding,
  Output,
  QueryList,
  signal,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  allAutocountCategories,
  AutocountContextType,
  PatternSymbolCategory,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { TranslocoService } from '@jsverse/transloco';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-autocount-side-panel',
  templateUrl: './autocount-side-panel.component.html',
  styleUrls: ['./autocount-side-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutoCountSidePanelComponent implements AfterViewInit {
  @Output() autoCountPanelCancelled = new EventEmitter();
  @Output() showAutoCountSearchResult = new EventEmitter<{ searchId: string; subSearchId?: string }>();
  @Output() newSearchClicked = new EventEmitter();
  @Output() repeatSearchClicked = new EventEmitter();
  @Output() reviewInGridClicked = new EventEmitter<{ searchId: string; subSearchId?: string }>();

  readonly reviewPrimarySearchId = signal<string>(undefined);
  readonly reviewSubSearchId = signal<string>(undefined);

  readonly showReviewPanel = computed(() => {
    const type = this.autocountFacade.activeContext()?.type;
    return type === AutocountContextType.ReviewingOnDrawing || type === AutocountContextType.AddingMissedSymbols;
  });
  @ViewChildren('displayGrid') private displayGrids!: QueryList<ElementRef<HTMLElement>>;
  @HostBinding('style.--autocount-side-panel-display-grid-width.px') displayGridWidthPx: number | undefined;

  readonly currentlyEditingSearchId = signal<string>(undefined);

  public static readonly COLLAPSED_STORAGE_KEY = 'autocount-panel-collapsed-categories';

  private loadCollapsedCategories(): Set<PatternSymbolCategory> {
    const stored =
      this.sessionStorageService.get<PatternSymbolCategory[]>(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY) || [];
    return new Set(stored);
  }

  private readonly collapsedCategories = signal(this.loadCollapsedCategories());

  toggleCategoryCollapsed(category: PatternSymbolCategory): void {
    this.collapsedCategories.update((set) => {
      const newSet = new Set(set);

      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      try {
        this.sessionStorageService.set(AutoCountSidePanelComponent.COLLAPSED_STORAGE_KEY, Array.from(newSet));
      } catch {
        // sessionStorage unavailable
      }
      return newSet;
    });
  }

  patternDataUrls = [];

  readonly searches = this.autocountFacade.activeDrawingSearches;
  readonly autocountAICategoryValues = Object.values(PatternSymbolCategory);
  readonly autoCountIndexMap = new Map<string, number>(
    this.autocountAICategoryValues.map((val, index) => [val, index])
  );

  private readonly categoryOrderMap = new Map<string, number>(
    allAutocountCategories.map((category, index) => [category, index])
  );

  readonly searchGroups = computed(() => {
    const groups = (this.searches() || []).reduce((groups, search) => {
      const category = search.category || null;
      let existingGroup = groups.find((group) => group.category === category);
      if (!existingGroup) {
        existingGroup = {
          category,
          categoryLabel: this.translateCategory(category),
          collapsed: this.collapsedCategories().has(category),
          searches: [],
        };
        groups.push(existingGroup);
      }

      existingGroup.searches.push(search);

      return groups;
    }, [] as SearchGroup[]);

    // Sort searches alphabetically by name within each group
    groups.forEach((group) => {
      group.searches.sort((a, b) => {
        const nameA = a.name?.toLowerCase() ?? '';
        const nameB = b.name?.toLowerCase() ?? '';
        return nameA.localeCompare(nameB);
      });
    });

    // Sort groups by the defined category order
    return groups.sort((a, b) => {
      const orderA = this.categoryOrderMap.get(a.category) ?? Number.MAX_SAFE_INTEGER;
      const orderB = this.categoryOrderMap.get(b.category) ?? Number.MAX_SAFE_INTEGER;
      return orderA - orderB;
    });
  });

  readonly doneAndRepeatableSearches = computed(() =>
    this.searches()?.filter((search) => search && search.isDone && search.isRepeatable)
  );

  private readonly allActiveDrawings = toSignal(this.drawingsApi.allActiveDrawings$);

  readonly targetDrawings = computed(() => {
    const selectedDrawingId = this.drawingsApi.selectedDrawing()?.id;
    return this.allActiveDrawings().filter((d) => d.isDigitalDrawing && d.id !== selectedDrawingId);
  });

  readonly showAutoCountAiToggle = computed(() => this.autocountFacade.autocountAiToggleFlag());

  constructor(
    private autocountFacade: AutocountFacade,
    private autoCountImageService: AutocountImageService,
    private drawingsApi: DrawingsApi,
    private sessionStorageService: SessionStorageService,
    private translocoService: TranslocoService
  ) {
    effect(() => {
      const searches = this.searches();
      if (Array.isArray(searches) && searches.length > 0) {
        searches.forEach((search) => {
          this.generatePatternDataUrl(search);
          if (search.subSearches?.length > 0) {
            const subSearches = search.subSearches;
            subSearches.forEach((subSearch) => {
              this.generatePatternDataUrl(subSearch);
            });
          }
        });
      }
    });
  }

  ngAfterViewInit() {
    queueMicrotask(() => this.updateDisplayGridWidth());
  }

  onPanelClosed() {
    this.autoCountPanelCancelled.emit();
  }

  onCloseReviewPanel(): void {
    this.autocountFacade.closeContext();
  }

  onReviewInGrid(event: { searchId: string; subSearchId?: string }): void {
    this.reviewInGridClicked.emit(event);
  }

  onReviewOnDrawing(): void {
    this.autocountFacade.reviewOnDrawing();
  }

  onNewSearchClicked() {
    this.newSearchClicked.emit();
  }

  onShowSearchResult(searchResult: SearchResult) {
    if (searchResult.isDone) {
      this.reviewPrimarySearchId.set(searchResult.searchId);
      this.reviewSubSearchId.set(undefined);
      this.showAutoCountSearchResult.emit({ searchId: searchResult.searchId });
    }
  }

  onShowSubSearchResult(searchId: string, subSearchResult: SearchResult) {
    if (subSearchResult.isDone) {
      this.reviewPrimarySearchId.set(searchId);
      this.reviewSubSearchId.set(subSearchResult.searchId);
      this.showAutoCountSearchResult.emit({ searchId: searchId, subSearchId: subSearchResult.searchId });
    }
  }

  deleteSearchResult(searchId: string) {
    this.autocountFacade.deletePatternSearch(searchId);
  }

  deleteSubSearchResult(searchId: string, subSearchId: string): void {
    this.autocountFacade.deletePatternSubSearch(searchId, subSearchId);
  }

  onRepeatSearchClicked() {
    this.repeatSearchClicked.emit();
  }

  private async generatePatternDataUrl(search: SearchResult) {
    const selectedDrawing = this.drawingsApi.selectedDrawing();
    if (!selectedDrawing) {
      return;
    }

    this.patternDataUrls[search?.searchId] = await this.autoCountImageService.generatePatternDataUrl(
      search,
      selectedDrawing.rotation
    );
  }

  onToggleEditingSearchName(isEditing: boolean, searchId: string) {
    this.currentlyEditingSearchId.set(isEditing ? searchId : undefined);
  }

  private updateDisplayGridWidth() {
    const maxWidth = Math.max(...this.displayGrids.map((grid) => Math.ceil(grid.nativeElement.scrollWidth)), 0);
    this.displayGridWidthPx = maxWidth > 0 ? maxWidth : undefined;
  }

  private translateCategory(category: PatternSymbolCategory): string {
    return this.translocoService.translate(
      category ? `${featureScopeName}.categories.${category}` : `${featureScopeName}.uncategorized`
    );
  }
}

class SearchGroup {
  category: PatternSymbolCategory;
  categoryLabel: string;
  collapsed: boolean;
  searches: SearchResult[];
}
