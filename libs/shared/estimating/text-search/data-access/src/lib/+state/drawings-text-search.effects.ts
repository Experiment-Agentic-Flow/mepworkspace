import { inject, Injectable } from '@angular/core';
import { FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, delay, map, switchMap, take } from 'rxjs/operators';
import { DrawingTextSearchService } from '../services/drawing-text-search.service';
import { TextSearchActions } from './text-search.actions';

/**
 * Backend error codes that indicate text scanning is required before search can run.
 */
const SCANNING_REQUIRED_ERROR_CODES = new Set([
  'DRAWING_TEXT_NOT_SCANNED',
  'TEXT_SCANNING_REQUIRED',
]);

const TEXT_NOT_READY_ERROR_CODE = 'TEXT_NOT_READY';

/**
 * Message fragments used by backend variants when text is not scanned yet.
 */
const DRAWING_NOT_SCANNED_MESSAGE_PATTERNS = [/not scanned/i, /text scanning required/i, /text not ready/i];

/**
 * Fallback HTTP status codes for older backend responses without structured error code.
 * Backend returns:
 *  - 202 Accepted: scanning in progress
 *  - 204 No Content: drawing not scanned
 *  - 404 Not Found: drawing not scanned (legacy)
 *  - 422 Unprocessable: scanning required
 */
const SCANNING_IN_PROGRESS_STATUS = 202;
const DRAWING_NOT_SCANNED_STATUS_FALLBACK = new Set([204, 404, 422]);

/**
 * Retry delay in milliseconds after text scanning completes before retrying the search.
 */
const SCANNING_RETRY_DELAY_MS = 1000;

/**
 * Poll delay while backend reports scanning is still processing.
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
                map(() => TextSearchActions.searchDrawing({
                  drawingId, fileKey, pdfPath, query,
                  retryCount: retryCount + 1,
                  isPostScanning: true,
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
                  error: new Error('OCR scanning timed out. Please try again later.'),
                }));
              }
              // Scanning is already running; poll less aggressively and retry search only.
              return of(null).pipe(
                delay(TEXT_NOT_READY_RETRY_DELAY_MS),
                map(() => TextSearchActions.searchDrawing({
                  drawingId, fileKey, pdfPath, query,
                  retryCount: retryCount + 1,
                  isPostScanning,
                }))
              );
            }

            // If the drawing is not scanned yet, trigger text scanning instead of failing.
            if (this.isScanningRequiredError(error)) {
              return of(TextSearchActions.triggerTextScanning({ drawingId, fileKey, pdfPath, query }));
            }
            return of(TextSearchActions.searchDrawingFailure({ error }));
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
              catchError((error: unknown) =>
                of(TextSearchActions.triggerTextScanningFailure({ error }))
              )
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

  private isScanningRequiredError(error: unknown): boolean {
    const code = this.getErrorCode(error);
    if (code && SCANNING_REQUIRED_ERROR_CODES.has(code)) {
      return true;
    }

    return this.hasNotScannedSignals(error);
  }

  private isTextNotReadyError(error: unknown): boolean {
    const code = this.getErrorCode(error);
    if (code === TEXT_NOT_READY_ERROR_CODE) {
      return true;
    }

    // Check for 202 status (scanning in progress)
    if (error instanceof Object && 'status' in error) {
      const status = (error as Record<string, unknown>)['status'];
      if (status === SCANNING_IN_PROGRESS_STATUS) {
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

  private hasNotScannedSignals(error: unknown): boolean {
    if (!(error instanceof Object)) {
      return false;
    }

    const err = error as Record<string, unknown>;
    const errorBody = (err['error'] ?? {}) as Record<string, unknown>;
    const status = err['status'];

    const rawMessage = errorBody['message'] ?? err['message'];
    const message = typeof rawMessage === 'string' ? rawMessage : '';
    if (message && DRAWING_NOT_SCANNED_MESSAGE_PATTERNS.some((pattern) => pattern.test(message))) {
      return true;
    }

    const statusCode = typeof status === 'number' ? status : Number(status);
    if (Number.isNaN(statusCode)) {
      return false;
    }

    return DRAWING_NOT_SCANNED_STATUS_FALLBACK.has(statusCode);
  }
}
