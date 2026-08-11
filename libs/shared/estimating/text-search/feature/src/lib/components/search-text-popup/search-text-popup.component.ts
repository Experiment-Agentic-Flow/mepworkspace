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
  untracked,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TextSearchFacade } from '@hcworkspace/shared/estimating/text-search/data-access';
import {
  DrawingSearchResult,
  FileCountResult,
  FileSearchMatch,
  TextSearchHighlight,
} from '@hcworkspace/shared/estimating/text-search/model';
import { TranslocoModule } from '@jsverse/transloco';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { EMPTY, Subject, firstValueFrom } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-search-text-popup',
  templateUrl: './search-text-popup.component.html',
  styleUrls: ['./search-text-popup.component.scss'],
  imports: [AngularSvgIconModule, FormsModule, TranslocoModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SearchTextPopupComponent {
  private static readonly SCANNING_OVERLAY_MIN_DISPLAY_MS = 4000;
  private static readonly ALL_DRAWINGS_ANALYSIS_RETRY_DELAY_MS = 1000;
  private static readonly MAX_ALL_DRAWINGS_ANALYSIS_PASSES = 4;
  private readonly injector = inject(Injector);
  private readonly drawingsFacade = inject(DrawingsFacade);
  private readonly textSearchFacade = inject(TextSearchFacade);
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  private readonly logger = inject(Logger);
  private readonly mepAuthenticateFacade = inject(MepAuthenticateFacade);
  private readonly allActiveDrawings = toSignal(this.drawingsFacade.allActiveDrawings$, {
    initialValue: [] as Drawing[],
  });
  private readonly currentDrawingId = toSignal(this.sharedGraphicalTakeoffApi.loadedDrawingId$);
  private readonly previousDrawingId = signal<string | undefined>(undefined);

  readonly isSearchTextVisible = this.textSearchFacade.isSearchTextVisible;
  readonly isDrawingRescanningEnabled = this.textSearchFacade.isDrawingRescanningEnabled;
  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  readonly allDrawingsBtn = viewChild<ElementRef<HTMLButtonElement>>('allDrawingsBtn');
  readonly allDrawingsList = viewChild<ElementRef<HTMLElement>>('allDrawingsList');

  readonly searchText = signal('');
  readonly allFilesSearchResult = signal<number | null>(null);
  readonly currentFileSearchResultIndex = signal(1);
  readonly searchResultMatches = signal<FileSearchMatch[]>([]);

  readonly isTextSearchInProgress = signal(false);
  /** Controls the scanning overlay visibility with a minimum display time for UX. */
  readonly isScanningOverlayVisible = signal(false);
  readonly isSearchingAllDrawings = signal(false);
  readonly isAllDrawingsDropdownOpen = signal(false);
  readonly isAllDrawingsAnalysisInProgress = signal(false);
  readonly allDrawingsTotalCount = signal<number | null>(null);
  readonly allDrawingsAnalyzedCount = signal(0);
  readonly allDrawingsToAnalyzeCount = signal(0);
  readonly allDrawingsFilter = signal('');
  readonly allDrawingsResults = signal<DrawingSearchResult[]>([]);

  readonly hasSearchBeenPerformed = computed(() => this.allFilesSearchResult() !== null);
  readonly hasSearchResults = computed(() => (this.allFilesSearchResult() ?? 0) > 0);
  readonly hasAllDrawingsSearchBeenPerformed = computed(() => this.allDrawingsTotalCount() !== null);
  readonly isSearchOrScanningInProgress = computed(
    () => this.isTextSearchInProgress() || this.isScanningOverlayVisible()
  );

  readonly filteredDrawingsWithResults = computed(() => {
    const filter = this.allDrawingsFilter().toLowerCase();
    if (!filter) {
      return this.allDrawingsResults();
    }
    return this.allDrawingsResults().filter((r) => r.drawing.name.toLowerCase().includes(filter));
  });

  private readonly currentDrawingFileKey = computed(
    () => this.allActiveDrawings().find((d) => d.id === this.currentDrawingId())?.pngPath ?? null
  );

  /** The pdfPath of the current drawing — forwarded for scanning when available. */
  private readonly currentDrawingPdfPath = computed(
    () => this.allActiveDrawings().find((d) => d.id === this.currentDrawingId())?.pdfPath ?? null
  );

  /** Triggers a new per-drawing OCR search; switchMap cancels any in-flight request. */
  private readonly searchTrigger$ = new Subject<{
    drawingId: string;
    fileKey: string;
    pdfPath?: string | null;
    query: string;
  }>();
  /** Triggers a new all-drawings count search; switchMap cancels any in-flight request. */
  private readonly allDrawingsSearchTrigger$ = new Subject<{
    query: string;
    uiSessionId: number;
    analysisPass: number;
  }>();

  /** Set to true when a search is aborted (close/clear) to prevent async completions from applying highlights. */
  private searchAborted = false;
  /** Set to true when a drawing navigation was initiated from within the search popup (all-drawings dropdown). */
  private isNavigatingFromSearch = false;
  private scanningOverlayHideTimer: ReturnType<typeof setTimeout> | null = null;
  private allDrawingsAnalysisRetryTimer: ReturnType<typeof setTimeout> | null = null;
  private allDrawingsUiSessionId = 0;

  private readonly currentDrawingMatches = computed(() =>
    this.searchResultMatches().filter((m) => m.drawingId === this.currentDrawingId())
  );

  private readonly activeDrawingHighlightIndex = computed(() => {
    const matches = this.currentDrawingMatches();
    if (matches.length === 0) return -1;

    const activeGlobal = this.searchResultMatches()[this.currentFileSearchResultIndex() - 1];
    if (!activeGlobal || activeGlobal.drawingId !== this.currentDrawingId()) return -1;

    return matches.findIndex((m) => m === activeGlobal);
  });

  constructor() {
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
        // Abort any in-flight search so its results/highlights aren't applied after the popup has closed.
        this.searchAborted = true;
        this.clearScanningOverlayHideTimer();
        this.clearAllDrawingsAnalysisRetryTimer();
        this.isScanningOverlayVisible.set(false);
        this.isTextSearchInProgress.set(false);
        this.searchText.set('');
        const hadSearch = untracked(() => this.allFilesSearchResult()) !== null;
        this.allFilesSearchResult.set(null);
        this.currentFileSearchResultIndex.set(1);
        this.searchResultMatches.set([]);
        this.resetAllDrawingsSearch(true);
        this.textSearchFacade.clearTextSearch();
        this.textSearchFacade.clearAllDrawingsTextSearch();
        if (hadSearch) {
          this.textSearchFacade.clearTextSearchHighlights();
        }
      }
    });

    this.searchTrigger$
      .pipe(
        switchMap(({ drawingId, fileKey, pdfPath, query }) =>
          this.textSearchFacade.searchDrawing(drawingId, fileKey, query, pdfPath).pipe(
            map((matches) => ({ matches, drawingId, query })),
            catchError(() => {
              this.isTextSearchInProgress.set(false);
              this.allFilesSearchResult.set(0);
              this.currentFileSearchResultIndex.set(0);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(({ matches, drawingId, query }) => {
        if (!this.searchAborted) {
          this.searchResultMatches.set(matches);
          this.allFilesSearchResult.set(matches.length);
          this.currentFileSearchResultIndex.set(matches.length > 0 ? 1 : 0);
          this.trackTextSearch(drawingId, query, matches.length);
        }
        this.isTextSearchInProgress.set(false);
      });

    this.allDrawingsSearchTrigger$
      .pipe(
        switchMap(({ query, uiSessionId, analysisPass }) =>
          this.textSearchFacade.countAllDrawings(query).pipe(
            map((counts) => ({ counts, query, uiSessionId, analysisPass })),
            catchError(() => {
              this.isSearchingAllDrawings.set(false);
              return EMPTY;
            })
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe(({ counts, query, uiSessionId, analysisPass }) => {
        if (this.searchAborted || !this.isActiveAllDrawingsUiSession(uiSessionId)) {
          this.isSearchingAllDrawings.set(false);
          return;
        }
        this.handleAllDrawingsCountResults(counts, query, uiSessionId, analysisPass);
      });

    // Monitor text scanning progress from facade and manage overlay visibility with minimum display time
    effect(() => {
      const isScanning = this.textSearchFacade.isTextScanningInProgress();
      const isAllDrawingsAnalysisActive = this.isAllDrawingsAnalysisInProgress();

      // During all-drawings reindexing we only show per-drawing progress (x/y) in the dropdown,
      // never the current-drawing scanning overlay in the top search area.
      if (isAllDrawingsAnalysisActive) {
        this.clearScanningOverlayHideTimer();
        this.isScanningOverlayVisible.set(false);
        return;
      }

      if (isScanning) {
        this.clearScanningOverlayHideTimer();
        this.isScanningOverlayVisible.set(true);
      } else if (this.isScanningOverlayVisible()) {
        // Scanning finished but overlay is visible - schedule hide with minimum display time
        this.scheduleScanningOverlayHide();
      }
    });

    effect(() => {
      if (!this.hasSearchBeenPerformed()) {
        return;
      }

      const highlights: TextSearchHighlight[] = this.currentDrawingMatches().map((m) => ({
        boundingBox: m.boundingBox,
        // textSearchHighlight.pageNumber is reserved for drawings with multiple layers/pages — the highlight
        // service uses it to render bounding boxes on the correct page. All current drawings are single-page
        // and the OCR API does not return page numbers yet, so 1 is always correct for now.
        // TODO [HON-38327]: Wire in the real page number once the API returns it.
        pageNumber: 1,
      }));

      this.textSearchFacade.highlightTextSearchResults(highlights, this.activeDrawingHighlightIndex());
    });
  }

  closeSearchTextContainer(): void {
    if (this.isSearchTextVisible()) {
      this.textSearchFacade.clearTextSearchHighlights();
      this.textSearchFacade.toggleSearchText();
    }
  }

  clearSearch(): void {
    this.searchAborted = true;
    this.clearScanningOverlayHideTimer();
    this.clearAllDrawingsAnalysisRetryTimer();
    this.isScanningOverlayVisible.set(false);
    this.isTextSearchInProgress.set(false);
    this.searchText.set('');
    this.allFilesSearchResult.set(null);
    this.currentFileSearchResultIndex.set(1);
    this.searchResultMatches.set([]);
    this.resetAllDrawingsSearch(true);
    this.textSearchFacade.clearTextSearch();
    this.textSearchFacade.clearAllDrawingsTextSearch();
    this.textSearchFacade.clearTextSearchHighlights();
    this.focusInput();
  }

  performSearch(): void {
    if (!this.searchText()) {
      return;
    }

    const drawingId = this.currentDrawingId();
    const fileKey = this.currentDrawingFileKey();
    const pdfPath = this.currentDrawingPdfPath();
    if (!drawingId || !fileKey) {
      return;
    }

    this.searchAborted = false;
    this.isTextSearchInProgress.set(true);
    this.resetAllDrawingsSearch(true);
    this.searchTrigger$.next({ drawingId, fileKey, pdfPath, query: this.searchText() });
  }

  // Sends TextSearchPerformed telemetry to LogRocket
  private trackTextSearch(drawingId: string, searchTerm: string, numberOfResults: number): void {
    this.logger.track('TextSearchPerformed', {
      userEmail: this.mepAuthenticateFacade.userEmail(),
      timestamp: new Date().toISOString(),
      drawingId,
      searchTerm,
      numberOfResults,
      searchTermLength: searchTerm.length,
    });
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
    if (this.isAllDrawingsDropdownOpen()) {
      this.closeAllDrawingsDropdown();
      return;
    }

    // Always refresh all-drawings results when opening so newly indexed drawings appear without
    // requiring the user to close/reopen the entire search popup.
    this.searchAllDrawings();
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
    const total = this.allFilesSearchResult() ?? 0;
    if (total === 0) return;
    this.currentFileSearchResultIndex.update((i) => (i > 1 ? i - 1 : total));
  }

  navigateNext(): void {
    const total = this.allFilesSearchResult() ?? 0;
    if (total === 0) return;
    this.currentFileSearchResultIndex.update((i) => (i < total ? i + 1 : 1));
  }

  private focusInput(): void {
    this.searchInput()?.nativeElement.focus();
  }

  private focusFilterInput(): void {
    this.filterInput()?.nativeElement.focus();
  }

  private searchAllDrawings(): void {
    const query = this.searchText();
    const uiSessionId = this.nextAllDrawingsUiSessionId();

    this.searchAborted = false;
    this.isSearchingAllDrawings.set(true);
    this.allDrawingsSearchTrigger$.next({ query, uiSessionId, analysisPass: 0 });
  }

  private handleAllDrawingsCountResults(
    counts: FileCountResult[],
    query: string,
    uiSessionId: number,
    analysisPass: number
  ): void {
    const drawingsToAnalyze = this.getDrawingsToAnalyze(counts);

    this.applyAllDrawingsCountResults(counts, uiSessionId);

    if (!this.isDrawingRescanningEnabled() || drawingsToAnalyze.length === 0) {
      this.isAllDrawingsAnalysisInProgress.set(false);
      return;
    }

    if (!this.isAllDrawingsAnalysisInProgress()) {
      this.allDrawingsAnalyzedCount.set(0);
      this.allDrawingsToAnalyzeCount.set(drawingsToAnalyze.length);
    }
    this.isAllDrawingsAnalysisInProgress.set(true);
    this.isAllDrawingsDropdownOpen.set(true);

    void this.analyzePendingDrawings(drawingsToAnalyze, query, uiSessionId, analysisPass);
  }

  private switchToDrawing(drawingId: string): void {
    const drawing = this.allActiveDrawings().find((d) => d.id === drawingId);
    const fileKey = drawing?.pngPath;
    const pdfPath = drawing?.pdfPath ?? null;
    if (!fileKey) {
      return;
    }
    this.isTextSearchInProgress.set(true);
    this.searchTrigger$.next({ drawingId, fileKey, pdfPath, query: this.searchText() });
  }

  private focusDrawingItemByIndex(index: number): void {
    const list = this.allDrawingsList()?.nativeElement;
    if (!list) return;
    const items = list.querySelectorAll<HTMLElement>('[data-drawing-item]');
    // Arrow keys clamp at the boundaries; Tab naturally exits the panel (intentional — WCAG 2.1 SC 2.1.2 allows Tab-out).
    const clamped = Math.max(0, Math.min(index, items.length - 1));
    items[clamped]?.focus();
  }

  private resetAllDrawingsSearch(invalidateSession = false): void {
    if (invalidateSession) {
      this.nextAllDrawingsUiSessionId();
    }
    this.isAllDrawingsAnalysisInProgress.set(false);
    this.allDrawingsAnalyzedCount.set(0);
    this.allDrawingsToAnalyzeCount.set(0);
    this.allDrawingsTotalCount.set(null);
    this.allDrawingsResults.set([]);
    this.allDrawingsFilter.set('');
    this.isAllDrawingsDropdownOpen.set(false);
  }

  private applyAllDrawingsCountResults(counts: FileCountResult[], uiSessionId: number): void {
    if (!this.isActiveAllDrawingsUiSession(uiSessionId)) {
      return;
    }

    const countsMap = new Map<string, number>();
    for (const c of counts) {
      if (!c.fileKey) {
        continue;
      }
      const key: string = c.fileKey as string;
      countsMap.set(key, c.count);
    }

    const existingPositiveCountsByFileKey = new Map<string, number>();
    for (const result of this.allDrawingsResults()) {
      const fileKey = result.drawing.pngPath;
      if (!fileKey || result.count <= 0) {
        continue;
      }
      existingPositiveCountsByFileKey.set(fileKey, result.count);
    }

    const digitalDrawings = this.allActiveDrawings().filter((d) => d.isDigitalDrawing);
    const drawingResults: DrawingSearchResult[] = digitalDrawings
      .map((d) => {
        const fileKey = d.pngPath ?? '';
        if (!fileKey) {
          return null;
        }

        // Keep known positive matches from the same UI session when recount is temporarily stale.
        const apiCount = countsMap.get(fileKey) ?? 0;
        const existingCount = existingPositiveCountsByFileKey.get(fileKey) ?? 0;
        const mergedCount = Math.max(apiCount, existingCount);

        if (mergedCount <= 0) {
          return null;
        }

        return { drawing: d, count: mergedCount };
      })
      .filter((result): result is DrawingSearchResult => result !== null);

    const total = drawingResults.reduce((sum, r) => sum + r.count, 0);
    this.allDrawingsResults.set(drawingResults);
    this.allDrawingsTotalCount.set(total);
    this.isSearchingAllDrawings.set(false);
    this.isAllDrawingsDropdownOpen.set(true);
  }

  private getDrawingsToAnalyze(counts: FileCountResult[]): Drawing[] {
    const drawingsWithResolvedCounts = new Set(
      counts
        .filter((countResult) => !!countResult.fileKey && countResult.count !== null && countResult.count !== undefined)
        .map((countResult) => countResult.fileKey)
    );
    const currentDrawingId = this.currentDrawingId();

    return this.allActiveDrawings().filter(
      (drawing) =>
        drawing.isDigitalDrawing &&
        !!drawing.pngPath &&
        drawing.id !== currentDrawingId &&
        !drawingsWithResolvedCounts.has(drawing.pngPath)
    );
  }

  private async analyzePendingDrawings(
    drawings: Drawing[],
    query: string,
    uiSessionId: number,
    analysisPass: number
  ): Promise<void> {
    for (const drawing of drawings) {
      const fileKey = drawing.pngPath;
      if (!fileKey) {
        this.incrementAnalyzedDrawingCount(uiSessionId);
        continue;
      }

      try {
        const matches = await firstValueFrom(
          this.textSearchFacade.searchDrawing(drawing.id, fileKey, query, drawing.pdfPath)
        );
        const matchCount = matches.filter((match) => match.drawingId === drawing.id).length;

        if (matchCount > 0) {
          this.upsertAllDrawingsResult(drawing, matchCount, uiSessionId);
        }
      } catch {
        // Keep processing other drawings even if one drawing fails to scan or search.
      }

      this.incrementAnalyzedDrawingCount(uiSessionId);
    }

    if (!this.isActiveAllDrawingsUiSession(uiSessionId)) {
      return;
    }

    if (analysisPass + 1 < SearchTextPopupComponent.MAX_ALL_DRAWINGS_ANALYSIS_PASSES) {
      this.scheduleAllDrawingsAnalysisRetry(query, uiSessionId, analysisPass + 1);
      return;
    }

    this.isAllDrawingsAnalysisInProgress.set(false);
  }

  private upsertAllDrawingsResult(drawing: Drawing, count: number, uiSessionId: number): void {
    if (!this.isActiveAllDrawingsUiSession(uiSessionId)) {
      return;
    }

    const resultsByDrawingId = new Map(this.allDrawingsResults().map((result) => [result.drawing.id, result] as const));
    resultsByDrawingId.set(drawing.id, { drawing, count });

    const orderedResults = this.allActiveDrawings()
      .filter((activeDrawing) => resultsByDrawingId.has(activeDrawing.id))
      .map((activeDrawing) => resultsByDrawingId.get(activeDrawing.id) as DrawingSearchResult);

    this.allDrawingsResults.set(orderedResults);
    this.allDrawingsTotalCount.set(orderedResults.reduce((sum, result) => sum + result.count, 0));
  }

  private incrementAnalyzedDrawingCount(uiSessionId: number): void {
    if (!this.isActiveAllDrawingsUiSession(uiSessionId)) {
      return;
    }

    this.allDrawingsAnalyzedCount.update((count) => {
      const totalToAnalyze = this.allDrawingsToAnalyzeCount();
      if (totalToAnalyze <= 0) {
        return count + 1;
      }

      return Math.min(count + 1, totalToAnalyze);
    });
  }

  private nextAllDrawingsUiSessionId(): number {
    this.allDrawingsUiSessionId += 1;
    return this.allDrawingsUiSessionId;
  }

  private scheduleAllDrawingsAnalysisRetry(query: string, uiSessionId: number, analysisPass: number): void {
    this.clearAllDrawingsAnalysisRetryTimer();
    this.allDrawingsAnalysisRetryTimer = setTimeout(() => {
      if (!this.isActiveAllDrawingsUiSession(uiSessionId) || this.searchAborted) {
        this.clearAllDrawingsAnalysisRetryTimer();
        return;
      }

      this.isSearchingAllDrawings.set(true);
      this.allDrawingsSearchTrigger$.next({ query, uiSessionId, analysisPass });
      this.clearAllDrawingsAnalysisRetryTimer();
    }, SearchTextPopupComponent.ALL_DRAWINGS_ANALYSIS_RETRY_DELAY_MS);
  }

  private clearAllDrawingsAnalysisRetryTimer(): void {
    if (this.allDrawingsAnalysisRetryTimer === null) {
      return;
    }

    clearTimeout(this.allDrawingsAnalysisRetryTimer);
    this.allDrawingsAnalysisRetryTimer = null;
  }

  private isActiveAllDrawingsUiSession(uiSessionId: number): boolean {
    return this.allDrawingsUiSessionId === uiSessionId;
  }

  private scheduleScanningOverlayHide(): void {
    this.clearScanningOverlayHideTimer();
    this.scanningOverlayHideTimer = setTimeout(() => {
      this.isScanningOverlayVisible.set(false);
      this.scanningOverlayHideTimer = null;
    }, SearchTextPopupComponent.SCANNING_OVERLAY_MIN_DISPLAY_MS);
  }

  private clearScanningOverlayHideTimer(): void {
    if (this.scanningOverlayHideTimer === null) {
      return;
    }
    clearTimeout(this.scanningOverlayHideTimer);
    this.scanningOverlayHideTimer = null;
  }
}
