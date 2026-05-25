import {
  Component,
  ElementRef,
  Injector,
  Signal,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, OcrSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
import { OcrSearchHighlight, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { EMPTY, Subject } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { DrawingSearchResult } from '../../models/drawing-search-result';
import { MOCK_DRAWING_OCR_RESULTS, MOCK_DRAWINGS_WITH_RESULTS_COUNT } from './mock-drawing-ocr-results';

@Component({
  selector: 'mep-search-text-popup',
  templateUrl: './search-text-popup.component.html',
  styleUrls: ['./search-text-popup.component.scss'],
  imports: [AngularSvgIconModule, FormsModule, TranslocoModule],
})
export class SearchTextPopupComponent {
  readonly isSearchTextVisible = this.sharedGraphicalTakeoffApi.isSearchTextVisible;
  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  readonly allDrawingsBtn = viewChild<ElementRef<HTMLButtonElement>>('allDrawingsBtn');
  readonly allDrawingsList = viewChild<ElementRef<HTMLElement>>('allDrawingsList');

  readonly searchText = signal('');
  readonly searchResultsTotal = signal<number | null>(null);
  readonly currentResultIndex = signal(1);
  readonly searchResultMatches = signal<OcrSearchMatch[]>([]);

  readonly isSearching = signal(false);
  readonly isSearchingAllDrawings = signal(false);
  readonly isAllDrawingsDropdownOpen = signal(false);
  readonly allDrawingsTotalCount = signal<number | null>(null);
  readonly allDrawingsFilter = signal('');
  readonly allDrawingsResults = signal<DrawingSearchResult[]>([]);

  readonly hasSearchBeenPerformed = computed(() => this.searchResultsTotal() !== null);
  readonly hasSearchResults = computed(() => (this.searchResultsTotal() ?? 0) > 0);
  readonly hasAllDrawingsSearchBeenPerformed = computed(() => this.allDrawingsTotalCount() !== null);

  readonly currentDrawingIdValue = computed(() => this.currentDrawingId());

  readonly filteredDrawingsWithResults = computed(() => {
    const filter = this.allDrawingsFilter().toLowerCase();
    if (!filter) {
      return this.allDrawingsResults();
    }
    return this.allDrawingsResults().filter((r) => r.drawing.name.toLowerCase().includes(filter));
  });

  private readonly currentDrawingId!: Signal<string | undefined>;
  private readonly previousDrawingId = signal<string | undefined>(undefined);

  /** The pngPath of the current drawing — used as the fileKey for OCR search queries. */
  private readonly currentDrawingFileKey = computed(
    () => this.allActiveDrawings().find((d) => d.id === this.currentDrawingId())?.pngPath ?? null
  );

  /** Triggers a new OCR search; switchMap cancels any in-flight request. */
  private readonly searchTrigger$ = new Subject<{ drawingId: string; fileKey: string; query: string }>();

  /** Set to true when a search is aborted (close/clear) to prevent async completions from applying highlights. */
  private searchAborted = false;
  /** Set to true when a drawing navigation was initiated from within the search popup (all-drawings dropdown). */
  private isNavigatingFromSearch = false;

  private readonly injector = inject(Injector);
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly allActiveDrawings = toSignal(this.drawingsFacade.allActiveDrawings$, {
    initialValue: [] as Drawing[],
  });

  private readonly currentDrawingMatches = computed(() =>
    this.searchResultMatches().filter((m) => m.drawingId === this.currentDrawingId())
  );

  private readonly activeDrawingHighlightIndex = computed(() => {
    const matches = this.currentDrawingMatches();
    if (matches.length === 0) return -1;

    const activeGlobal = this.searchResultMatches()[this.currentResultIndex() - 1];
    if (!activeGlobal || activeGlobal.drawingId !== this.currentDrawingId()) return -1;

    return matches.findIndex((m) => m.bbox === activeGlobal.bbox);
  });

  constructor(private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi) {
    this.currentDrawingId = toSignal(sharedGraphicalTakeoffApi.loadedDrawingId$);

    effect(() => {
      const curr = this.currentDrawingId();
      const prev = this.previousDrawingId();
      if (curr && prev && curr !== prev && this.hasSearchBeenPerformed()) {
        if (this.isNavigatingFromSearch) {
          this.isNavigatingFromSearch = false;
          this.switchToDrawing(curr);
        } else {
          this.closeSearchTextContainer();
        }
      }
      this.previousDrawingId.set(curr);
    });

    effect(() => {
      if (this.isAllDrawingsDropdownOpen()) {
        afterNextRender(() => this.focusFilterInput(), { injector: this.injector });
      }
    });

    effect(() => {
      if (this.isSearchTextVisible()) {
        afterNextRender(() => this.focusInput(), { injector: this.injector });
      } else {
        this.isSearching.set(false);
        this.searchText.set('');
        this.searchResultsTotal.set(null);
        this.currentResultIndex.set(1);
        this.searchResultMatches.set([]);
        this.resetAllDrawingsSearch();
        this.drawingsFacade.clearOcrSearch();
      }
    });

    this.searchTrigger$
      .pipe(
        switchMap(({ drawingId, fileKey, query }) =>
          this.drawingsFacade.searchDrawingOcr(drawingId, fileKey, query).pipe(
            catchError(() => {
              this.isSearching.set(false);
              this.searchResultsTotal.set(0);
              this.currentResultIndex.set(0);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((matches) => {
        if (!this.searchAborted) {
          this.searchResultMatches.set(matches);
          this.searchResultsTotal.set(matches.length);
          this.currentResultIndex.set(matches.length > 0 ? 1 : 0);
        }
        this.isSearching.set(false);
      });

    effect(() => {
      if (!this.hasSearchBeenPerformed()) {
        return;
      }

      const highlights: OcrSearchHighlight[] = this.currentDrawingMatches().map((m) => ({
        boundingBox: m.bbox,
        // TODO [HON-38327]: The OCR search API does not return page numbers. Defaulting to 1 (single-page drawings).
        pageNumber: 1,
      }));

      this.sharedGraphicalTakeoffApi.highlightOcrSearchResults(highlights, this.activeDrawingHighlightIndex());
    });
  }

  closeSearchTextContainer(): void {
    if (this.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffApi.clearOcrSearchHighlights();
      this.sharedGraphicalTakeoffApi.toggleSearchText();
    }
  }

  clearSearch(): void {
    this.searchAborted = true;
    this.isSearching.set(false);
    this.searchText.set('');
    this.searchResultsTotal.set(null);
    this.currentResultIndex.set(1);
    this.searchResultMatches.set([]);
    this.resetAllDrawingsSearch();
    this.drawingsFacade.clearOcrSearch();
    this.sharedGraphicalTakeoffApi.clearOcrSearchHighlights();
    this.focusInput();
  }

  performSearch(): void {
    if (!this.searchText()) {
      return;
    }

    const drawingId = this.currentDrawingId();
    const fileKey = this.currentDrawingFileKey();
    if (!drawingId || !fileKey) {
      return;
    }

    this.searchAborted = false;
    this.isSearching.set(true);
    this.resetAllDrawingsSearch();
    this.searchTrigger$.next({ drawingId, fileKey, query: this.searchText() });
  }

  selectDrawingFromResults(result: DrawingSearchResult): void {
    this.closeAllDrawingsDropdown();
    if (result.drawing.id !== this.currentDrawingId()) {
      this.isNavigatingFromSearch = true;
      this.drawingsFacade.selectDrawing(result.drawing.id);
    }
  }

  handleSearchAllDrawingsClick(): void {
    if (this.isSearchingAllDrawings() || !this.hasSearchBeenPerformed()) {
      return;
    }
    if (!this.hasAllDrawingsSearchBeenPerformed()) {
      this.searchAllDrawings();
    } else {
      this.isAllDrawingsDropdownOpen.update((open) => !open);
    }
  }

  closeAllDrawingsDropdown(): void {
    this.isAllDrawingsDropdownOpen.set(false);
  }

  closeDropdownAndReturnFocus(): void {
    this.closeAllDrawingsDropdown();
    this.allDrawingsBtn()?.nativeElement.focus();
  }

  handleDropdownFilterKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation(); // prevent bubbling to toolbar's (keydown.escape) which would close the whole popup
      this.closeDropdownAndReturnFocus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusDrawingItemByIndex(0);
    }
  }

  handleDrawingItemKeydown(event: KeyboardEvent, index: number, result: DrawingSearchResult): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.selectDrawingFromResults(result);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.focusDrawingItemByIndex(index + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (index === 0) {
        this.focusFilterInput();
      } else {
        this.focusDrawingItemByIndex(index - 1);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation(); // prevent bubbling to toolbar's (keydown.escape) which would close the whole popup
      this.closeDropdownAndReturnFocus();
    }
  }

  navigatePrevious(): void {
    const total = this.searchResultsTotal() ?? 0;
    if (total === 0) return;
    this.currentResultIndex.update((i) => (i > 1 ? i - 1 : total));
  }

  navigateNext(): void {
    const total = this.searchResultsTotal() ?? 0;
    if (total === 0) return;
    this.currentResultIndex.update((i) => (i < total ? i + 1 : 1));
  }

  private focusInput(): void {
    this.searchInput()?.nativeElement.focus();
  }

  private focusFilterInput(): void {
    this.filterInput()?.nativeElement.focus();
  }

  private searchAllDrawings(): void {
    this.isSearchingAllDrawings.set(true);
    const query = this.searchText().toLowerCase();
    const capturedSearchAborted = () => this.searchAborted;

    // TODO: replace with real OCR API call for all drawings.
    // Current drawing results are taken from the already-performed per-drawing search.
    // Other drawings are simulated by mapping mock data to real drawings (excluding No Drawing).
    setTimeout(() => {
      if (capturedSearchAborted()) {
        this.isSearchingAllDrawings.set(false);
        return;
      }

      const currentId = this.currentDrawingId();
      // Exclude the "No Drawing" placeholder. The selector identifies it by order === 1000000;
      // we use the same heuristic because isNoDrawing may be undefined in runtime API responses.
      const realDrawings = this.allActiveDrawings().filter((d) => !d.isNoDrawing && d.order !== 1000000);
      const resultsMap = new Map<string, DrawingSearchResult>();

      // Use the already-computed count for the current drawing.
      const currentDrawing = realDrawings.find((d) => d.id === currentId);
      const currentCount = this.currentDrawingMatches().length;
      const currentIncluded = !!currentDrawing && currentCount > 0;
      if (currentIncluded) {
        resultsMap.set(currentDrawing!.id, { drawing: currentDrawing!, count: currentCount });
      }

      // Simulate results for other drawings up to the configured limit.
      // The current drawing occupies one slot when it has results, so reduce
      // the remaining slots accordingly to keep total ≤ MOCK_DRAWINGS_WITH_RESULTS_COUNT.
      // Mock OCR data is cycled (via modulo) when there are more drawings than mock entries.
      const otherLimit = MOCK_DRAWINGS_WITH_RESULTS_COUNT - (currentIncluded ? 1 : 0);
      const otherDrawings = realDrawings
        .filter((d) => d.id !== currentId)
        .slice(0, otherLimit);
      for (let i = 0; i < otherDrawings.length; i++) {
        const mockDrawing = MOCK_DRAWING_OCR_RESULTS[i % MOCK_DRAWING_OCR_RESULTS.length];
        const realDrawing = otherDrawings[i];
        let count = 0;
        for (const element of mockDrawing.ocrElements ?? []) {
          if (element.text.toLowerCase().includes(query)) {
            count++;
          }
        }
        if (count > 0) {
          resultsMap.set(realDrawing.id, { drawing: realDrawing, count });
        }
      }

      // Preserve the page order from the full drawings list.
      const drawingResults = realDrawings
        .map((d) => resultsMap.get(d.id))
        .filter((r): r is DrawingSearchResult => r !== undefined);

      const total = drawingResults.reduce((sum, r) => sum + r.count, 0);

      this.allDrawingsResults.set(drawingResults);
      this.allDrawingsTotalCount.set(total);
      this.isSearchingAllDrawings.set(false);
      this.isAllDrawingsDropdownOpen.set(true);
    }, 500);
  }


  private switchToDrawing(drawingId: string): void {
    const fileKey = this.allActiveDrawings().find((d) => d.id === drawingId)?.pngPath;
    if (!fileKey) {
      return;
    }
    this.isSearching.set(true);
    this.searchTrigger$.next({ drawingId, fileKey, query: this.searchText() });
  }

  private focusDrawingItemByIndex(index: number): void {
    const list = this.allDrawingsList()?.nativeElement;
    if (!list) return;
    const items = list.querySelectorAll<HTMLElement>('[data-drawing-item]');
    // Arrow keys clamp at the boundaries; Tab naturally exits the panel (intentional — WCAG 2.1 SC 2.1.2 allows Tab-out).
    const clamped = Math.max(0, Math.min(index, items.length - 1));
    items[clamped]?.focus();
  }

  private resetAllDrawingsSearch(): void {
    this.allDrawingsTotalCount.set(null);
    this.allDrawingsResults.set([]);
    this.allDrawingsFilter.set('');
    this.isAllDrawingsDropdownOpen.set(false);
  }
}
