import { inject, Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, delay, map, switchMap, take } from 'rxjs/operators';
import {
  DrawingTextSearchService,
  FileTextDataStatuses,
  isTextScanError,
} from '../services/drawing-text-search.service';
import { TextSearchActions } from './text-search.actions';

/**
 * Retry delay in milliseconds after text scanning completes before retrying the search.
 */
const SCANNING_RETRY_DELAY_MS = 1000;

/**
 * Poll delay while backend reports scanning is still in progress.
 * Set to 15 seconds to give the server adequate time to process OCR.
 */
const TEXT_NOT_READY_RETRY_DELAY_MS = 15000;

/**
 * Maximum number of polling retries while the scan is in progress.
 * After this limit, the search fails rather than polling indefinitely.
 * At 15s intervals, 12 retries = 3 minutes total wait.
 */
const MAX_TEXT_NOT_READY_RETRIES = 12;

@Injectable()
export class DrawingsTextSearchEffects {
  private readonly actions$ = inject(Actions);
  private readonly drawingTextSearchService = inject(DrawingTextSearchService);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly isDrawingRescanningEnabled = this.featureFlagsApi.getFlagStatus(
    'TruEst_LC_2DCanvas_EnableDrawingRescanning'
  );

  readonly searchDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.searchDrawing),
      switchMap(({ drawingId, fileKey, pdfPath, query, retryCount = 0, isPostScanning = false }) =>
        this.drawingTextSearchService.searchDrawing(fileKey, query).pipe(
          switchMap((results) => {
            const matches: FileSearchMatch[] = results.map((r) => ({
              drawingId,
              fileKey: r.fileKey,
              boundingBox: r.boundingBox,
            }));

            // If we got 0 results right after scanning, backend might still be processing the scan.
            // Retry with polling delay until we get results or hit max retries.
            if (matches.length === 0 && isPostScanning && retryCount < MAX_TEXT_NOT_READY_RETRIES) {
              return of(null).pipe(
                delay(TEXT_NOT_READY_RETRY_DELAY_MS),
                map(() =>
                  TextSearchActions.searchDrawing({
                    drawingId,
                    fileKey,
                    pdfPath,
                    query,
                    retryCount: retryCount + 1,
                    isPostScanning: true,
                  })
                )
              );
            }

            return of(TextSearchActions.searchDrawingSuccess({ drawingId, matches }));
          }),
          catchError((error: unknown) => {
            if (!isTextScanError(error)) {
              return of(TextSearchActions.searchDrawingFailure({ error }));
            }

            switch (error.textScanStatus) {
              case FileTextDataStatuses.Processing:
                // Scanning is already running; poll less aggressively and retry search only.
                if (retryCount >= MAX_TEXT_NOT_READY_RETRIES) {
                  return of(
                    TextSearchActions.searchDrawingFailure({
                      error: new Error('OCR scanning timed out. Please try again later.'),
                    })
                  );
                }
                return of(null).pipe(
                  delay(TEXT_NOT_READY_RETRY_DELAY_MS),
                  map(() =>
                    TextSearchActions.searchDrawing({
                      drawingId,
                      fileKey,
                      pdfPath,
                      query,
                      retryCount: retryCount + 1,
                      isPostScanning,
                    })
                  )
                );

              case FileTextDataStatuses.NotScanned:
                // Drawing hasn't been scanned yet — trigger scanning instead of failing.
                if (!this.isDrawingRescanningEnabled()) {
                  // Feature is disabled for this user: do not attempt scanning and do not surface an error.
                  return of(TextSearchActions.searchDrawingSuccess({ drawingId, matches: [] }));
                }
                return of(TextSearchActions.triggerTextScanning({ drawingId, fileKey, pdfPath, query }));

              case FileTextDataStatuses.Failed:
                return of(
                  TextSearchActions.searchDrawingFailure({
                    error: new Error('Text scanning failed for this drawing. Trigger scanning and try again.'),
                  })
                );

              default:
                return of(TextSearchActions.searchDrawingFailure({ error }));
            }
          })
        )
      )
    )
  );

  /**
   * Triggers text scanning on a drawing that hasn't been scanned yet.
   * After scanning completes, retries the search.
   */
  readonly triggerTextScanning$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.triggerTextScanning),
      switchMap(({ drawingId, fileKey, pdfPath, query }) =>
        !this.isDrawingRescanningEnabled()
          ? of(TextSearchActions.triggerTextScanningSuccess({ drawingId, fileKey, pdfPath, query }))
          :
        this.estimatesApi.selectedEstimateId$.pipe(
          take(1),
          switchMap((estimateId) =>
            this.drawingTextSearchService.triggerTextScanning(estimateId, fileKey, pdfPath).pipe(
              switchMap(() =>
                // Delay briefly to allow backend scanning to start, then retry the search
                of(null).pipe(
                  delay(SCANNING_RETRY_DELAY_MS),
                  map(() => TextSearchActions.triggerTextScanningSuccess({ drawingId, fileKey, pdfPath, query }))
                )
              ),
              catchError((error: unknown) => of(TextSearchActions.triggerTextScanningFailure({ error })))
            )
          )
        )
      )
    )
  );

  /**
   * After text scanning succeeds, automatically retry the search.
   * Sets isPostScanning flag so empty results trigger polling instead of immediate success.
   */
  readonly retrySearchAfterScanning$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.triggerTextScanningSuccess),
      map(({ drawingId, fileKey, pdfPath, query }) =>
        TextSearchActions.searchDrawing({ drawingId, fileKey, pdfPath, query, isPostScanning: true })
      )
    )
  );
}
