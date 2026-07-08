import { inject, Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, delay, map, switchMap, take } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { TextSearchActions } from './text-search.actions';

/**
 * Backend error codes that indicate text extraction/indexing is required before search can run.
 */
const EXTRACTION_REQUIRED_ERROR_CODES = new Set([
  'DRAWING_TEXT_NOT_INDEXED',
  'TEXT_EXTRACTION_REQUIRED',
]);

const TEXT_NOT_READY_ERROR_CODE = 'TEXT_NOT_READY';

/**
 * Message fragments used by backend variants when text is not indexed yet.
 */
const DRAWING_NOT_INDEXED_MESSAGE_PATTERNS = [/not indexed/i, /text extraction required/i, /text not ready/i];

/**
 * Fallback HTTP status codes for older backend responses without structured error code.
 * Backend returns:
 *  - 202 Accepted: extraction in progress
 *  - 204 No Content: drawing not indexed
 *  - 404 Not Found: drawing not indexed (legacy)
 *  - 422 Unprocessable: extraction required
 */
const EXTRACTION_IN_PROGRESS_STATUS = 202;
const DRAWING_NOT_INDEXED_STATUS_FALLBACK = new Set([204, 404, 422]);

/**
 * Retry delay in milliseconds after text extraction completes before retrying the search.
 */
const EXTRACTION_RETRY_DELAY_MS = 1000;

/**
 * Poll delay while backend reports extraction is still processing.
 * Set to 15 seconds to give the server adequate time to process OCR.
 */
const TEXT_NOT_READY_RETRY_DELAY_MS = 15000;

/**
 * Maximum number of polling retries when TEXT_NOT_READY persists.
 * After this limit, the search fails rather than polling indefinitely.
 * At 15s intervals, 12 retries = 3 minutes total wait.
 */
const MAX_TEXT_NOT_READY_RETRIES = 12;

@Injectable()
export class DrawingsTextSearchEffects {
  private readonly actions$ = inject(Actions);
  private readonly drawingTextSearchService = inject(DrawingTextSearchService);
  private readonly estimatesApi = inject(EstimatesApi);

  readonly searchDrawing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.searchDrawing),
      switchMap(({ drawingId, fileKey, pdfPath, query, retryCount = 0, isPostExtraction = false }) =>
        this.drawingTextSearchService.searchDrawing(fileKey, query).pipe(
          switchMap((results) => {
            const matches: FileSearchMatch[] = results.map((r) => ({
              drawingId,
              fileKey: r.fileKey,
              boundingBox: r.boundingBox,
            }));

            // If we got 0 results right after extraction, backend might still be indexing.
            // Retry with polling delay until we get results or hit max retries.
            if (matches.length === 0 && isPostExtraction && retryCount < MAX_TEXT_NOT_READY_RETRIES) {
              return of(null).pipe(
                delay(TEXT_NOT_READY_RETRY_DELAY_MS),
                map(() => TextSearchActions.searchDrawing({
                  drawingId, fileKey, pdfPath, query,
                  retryCount: retryCount + 1,
                  isPostExtraction: true,
                }))
              );
            }

            return of(TextSearchActions.searchDrawingSuccess({ drawingId, matches }));
          }),
          catchError((error: unknown) => {
            if (this.isTextNotReadyError(error)) {
              // Check if we've exceeded max retries
              if (retryCount >= MAX_TEXT_NOT_READY_RETRIES) {
                return of(TextSearchActions.searchDrawingFailure({
                  error: new Error('OCR extraction timed out. Please try again later.'),
                }));
              }
              // Extraction is already running; poll less aggressively and retry search only.
              return of(null).pipe(
                delay(TEXT_NOT_READY_RETRY_DELAY_MS),
                map(() => TextSearchActions.searchDrawing({
                  drawingId, fileKey, pdfPath, query,
                  retryCount: retryCount + 1,
                  isPostExtraction,
                }))
              );
            }

            // If the drawing is not indexed yet, trigger text extraction instead of failing.
            if (this.isExtractionRequiredError(error)) {
              return of(TextSearchActions.triggerTextExtraction({ drawingId, fileKey, pdfPath, query }));
            }
            return of(TextSearchActions.searchDrawingFailure({ error }));
          })
        )
      )
    )
  );

  /**
   * Triggers text extraction on a drawing that hasn't been indexed yet.
   * After extraction completes, retries the search.
   */
  readonly triggerTextExtraction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.triggerTextExtraction),
      switchMap(({ drawingId, fileKey, pdfPath, query }) =>
        this.estimatesApi.selectedEstimateId$.pipe(
          take(1),
          switchMap((estimateId) =>
            this.drawingTextSearchService.triggerTextExtraction(estimateId, fileKey, pdfPath).pipe(
              switchMap(() =>
                // Delay briefly to allow backend indexing to start, then retry the search
                of(null).pipe(
                  delay(EXTRACTION_RETRY_DELAY_MS),
                  map(() => TextSearchActions.triggerTextExtractionSuccess({ drawingId, fileKey, pdfPath, query }))
                )
              ),
              catchError((error: unknown) =>
                of(TextSearchActions.triggerTextExtractionFailure({ error }))
              )
            )
          )
        )
      )
    )
  );

  /**
   * After text extraction succeeds, automatically retry the search.
   * Sets isPostExtraction flag so empty results trigger polling instead of immediate success.
   */
  readonly retrySearchAfterExtraction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TextSearchActions.triggerTextExtractionSuccess),
      map(({ drawingId, fileKey, pdfPath, query }) =>
        TextSearchActions.searchDrawing({ drawingId, fileKey, pdfPath, query, isPostExtraction: true })
      )
    )
  );

  constructor() {}

  private isExtractionRequiredError(error: unknown): boolean {
    const code = this.getErrorCode(error);
    if (code && EXTRACTION_REQUIRED_ERROR_CODES.has(code)) {
      return true;
    }

    return this.hasNotIndexedSignals(error);
  }

  private isTextNotReadyError(error: unknown): boolean {
    const code = this.getErrorCode(error);
    if (code === TEXT_NOT_READY_ERROR_CODE) {
      return true;
    }

    // Check for 202 status (extraction in progress)
    if (error instanceof Object && 'status' in error) {
      const status = (error as Record<string, unknown>)['status'];
      if (status === EXTRACTION_IN_PROGRESS_STATUS) {
        return true;
      }
    }

    return this.hasTextNotReadyMessage(error);
  }

  private getErrorCode(error: unknown): string {
    if (!(error instanceof Object)) {
      return '';
    }

    const err = error as Record<string, unknown>;
    const errorBody = (err['error'] ?? {}) as Record<string, unknown>;
    const rawCode = errorBody['errorCode'] ?? errorBody['code'] ?? err['code'];
    return typeof rawCode === 'string' ? rawCode.toUpperCase() : '';
  }

  private hasTextNotReadyMessage(error: unknown): boolean {
    if (!(error instanceof Object)) {
      return false;
    }

    const err = error as Record<string, unknown>;
    const errorBody = (err['error'] ?? {}) as Record<string, unknown>;
    const rawMessage = errorBody['message'] ?? err['message'];
    const message = typeof rawMessage === 'string' ? rawMessage : '';
    return /text not ready|still processing/i.test(message);
  }

  private hasNotIndexedSignals(error: unknown): boolean {
    if (!(error instanceof Object)) {
      return false;
    }

    const err = error as Record<string, unknown>;
    const errorBody = (err['error'] ?? {}) as Record<string, unknown>;
    const status = err['status'];

    const rawMessage = errorBody['message'] ?? err['message'];
    const message = typeof rawMessage === 'string' ? rawMessage : '';
    if (message && DRAWING_NOT_INDEXED_MESSAGE_PATTERNS.some((pattern) => pattern.test(message))) {
      return true;
    }

    const statusCode = typeof status === 'number' ? status : Number(status);
    if (Number.isNaN(statusCode)) {
      return false;
    }

    return DRAWING_NOT_INDEXED_STATUS_FALLBACK.has(statusCode);
  }
}
