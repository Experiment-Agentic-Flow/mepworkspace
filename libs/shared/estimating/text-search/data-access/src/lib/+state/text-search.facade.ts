import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FileCountResult, FileSearchMatch, TextSearchHighlight } from '@hcworkspace/shared/estimating/text-search/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { AllDrawingsTextSearchActions, TextSearchActions } from './text-search.actions';
import { textSearchQuery } from './text-search.selectors';

@Injectable({
  providedIn: 'root',
})
export class TextSearchFacade {
  private readonly store = inject(Store) as Store<any>;
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  readonly isTextSearchEnabled = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_TextSearch');
  readonly isSearchTextVisible = signal<boolean>(false);
  readonly textSearchHighlights = signal<TextSearchHighlight[]>([]);
  readonly activeTextHighlightIndex = signal<number>(-1);

  /** True while text extraction/indexing is being performed by the backend. */
  readonly isTextExtractionInProgress = signal<boolean>(false);

  constructor() {
    // Monitor extraction start
    this.actions$
      .pipe(
        ofType(TextSearchActions.triggerTextExtraction),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isTextExtractionInProgress.set(true);
      });

    // Monitor extraction completion (success or failure)
    this.actions$
      .pipe(
        ofType(
          TextSearchActions.triggerTextExtractionSuccess,
          TextSearchActions.triggerTextExtractionFailure
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isTextExtractionInProgress.set(false);
      });
  }

  /**
   * Dispatches an OCR text search for the given drawing file key, waits for the result,
   * and returns an observable that emits the matched bounding boxes.
   *
   * @param drawingId  Client-side drawing id (for state correlation).
   * @param fileKey    Drawing.pngPath — the key used to query the OCR search endpoint.
   * @param query      Text to search for.
   * @param pdfPath    Drawing.pdfPath — forwarded for extraction when available.
   */
  searchDrawing(drawingId: string, fileKey: string, query: string, pdfPath?: string | null): Observable<FileSearchMatch[]> {
    this.store.dispatch(TextSearchActions.searchDrawing({ drawingId, fileKey, pdfPath, query }));
    return this.store.select(textSearchQuery.getTextSearchStatus).pipe(
      filter((status) => status === 'success' || status === 'failure'),
      take(1),
      withLatestFrom(this.store.select(textSearchQuery.getTextSearchMatches)),
      map(([status, matches]) => {
        if (status === 'failure') {
          throw new Error('OCR search failed');
        }
        return matches;
      })
    );
  }

  clearTextSearch(): void {
    this.store.dispatch(TextSearchActions.clearTextSearch());
  }

  /**
   * Dispatches a count search across all drawings in the currently selected estimate,
   * waits for the result, and returns an observable that emits per-drawing match counts.
   *
   * @param query  Text to search for.
   */
  countAllDrawings(query: string): Observable<FileCountResult[]> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      take(1),
      switchMap((estimateId) => {
        this.store.dispatch(AllDrawingsTextSearchActions.countAllDrawings({ estimateId, query }));
        return this.store.select(textSearchQuery.getAllDrawingsTextSearchCountStatus).pipe(
          filter((status) => status === 'success' || status === 'failure'),
          take(1),
          withLatestFrom(this.store.select(textSearchQuery.getAllDrawingsTextSearchCounts)),
          map(([status, counts]) => {
            if (status === 'failure') {
              throw new Error('OCR all-drawings count search failed');
            }
            return counts;
          })
        );
      })
    );
  }

  clearAllDrawingsTextSearch(): void {
    this.store.dispatch(AllDrawingsTextSearchActions.clearAllDrawingsTextSearch());
  }

  toggleSearchText(): void {
    this.isSearchTextVisible.set(!this.isSearchTextVisible());
  }

  closeSearchText(): void {
    if (this.isSearchTextVisible()) {
      this.clearTextSearchHighlights();
      this.isSearchTextVisible.set(false);
    }
  }

  highlightTextSearchResults(highlights: TextSearchHighlight[], activeIndex: number): void {
    this.textSearchHighlights.set(highlights);
    this.activeTextHighlightIndex.set(activeIndex);
  }

  clearTextSearchHighlights(): void {
    this.textSearchHighlights.set([]);
    this.activeTextHighlightIndex.set(-1);
  }
}
