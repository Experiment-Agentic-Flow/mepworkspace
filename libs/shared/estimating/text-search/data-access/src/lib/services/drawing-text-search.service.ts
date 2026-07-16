import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

/**
 * Text scan status values returned by the backend (see FileTextDataStatuses on the server).
 * GetBoundingBoxes returns the current status in the error body's `textScanStatus` property
 * whenever the drawing's text scan has not completed successfully.
 */
export const FileTextDataStatuses = {
  NotScanned: 'TEXT_SCAN_NOT_SCANNED',
  Processing: 'TEXT_SCAN_IN_PROGRESS',
  Completed: 'TEXT_SCAN_COMPLETED',
  Failed: 'TEXT_SCAN_FAILED',
} as const;

export type FileTextDataStatus = (typeof FileTextDataStatuses)[keyof typeof FileTextDataStatuses];

const TEXT_SCAN_STATUS_KEY = 'textScanStatus';

/**
 * Normalized error thrown by searchDrawing whenever the drawing's text scan is not completed.
 * `textScanStatus` mirrors GetBoundingBoxes on the server and drives what the effect does next
 * (wait/retry, trigger a scan, or fail).
 */
export interface TextScanError {
  textScanStatus: FileTextDataStatus | 'UNKNOWN';
  httpStatus?: number;
  message: string;
  cause: unknown;
}

export function isTextScanError(error: unknown): error is TextScanError {
  return error instanceof Object && TEXT_SCAN_STATUS_KEY in error;
}

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:   GET /text-lines/bounding-boxes?fileKey={fileKey}&query={query}  → FileTextSearchResult[]
 *  - Count all:     GET /text-lines/counts?estimateId={id}&query={query}            → FileCountResult[]
 *  - Scan text:     POST /text-scan-jobs with body { fileKey }                      → void (triggers scanning)
 *
 * GetBoundingBoxes on the server returns:
 *  - 200: text scan completed — body is the match array.
 *  - Any other status (400/401/404/422): text scan is not completed. The error body carries
 *    `textScanStatus` (NOT_SCANNED, IN_PROGRESS or FAILED) so callers know what to do next.
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingTextSearchService {
  private readonly patternBaseUri = inject<string>(PATTERN_BASE_URI);
  private readonly httpClient = inject(HttpClient);

  searchDrawing(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<FileTextSearchResult[]>(`${this.patternBaseUri}/text-lines/bounding-boxes`, { params }).pipe(
      catchError((error: unknown) => throwError(() => this.toTextScanError(error)))
    );
  }

  countAllDrawings(estimateId: string, query: string): Observable<FileCountResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<FileCountResult[]>(`${this.patternBaseUri}/text-lines/counts`, { params });
  }

  /**
    * Triggers text scanning for a single drawing.
    * This is called when a search fails due to the drawing not being scanned yet.
   *
    * @param estimateId Estimate ID for the scanning request.
    * @param pngPath Drawing.pngPath — the file to scan text from.
    * @param pdfPath Drawing.pdfPath — optional PDF path for scanning.
   */
    triggerTextScanning(estimateId: string, pngPath: string, pdfPath?: string | null): Observable<void> {
    const body = {
      EstimateId: estimateId,
      Drawings: [
        {
          PngPath: pngPath,
          PdfPath: pdfPath ?? '',
        },
      ],
    };

    return this.httpClient.post<void>(`${this.patternBaseUri}/text-scan-jobs`, body).pipe(
      catchError((error: unknown) => {
        // 202 Accepted is expected - scanning has been queued/started.
        // 409 Conflict is expected when scanning is already in progress or queued.
        // Both are not failures — scanning has been triggered successfully.
        if (error instanceof Object && 'status' in error && (error.status === 202 || error.status === 409)) {
          return of(void 0);
        }
        // Other errors should fail the scanning trigger.
        return throwError(() => error);
      })
    );
  }

  private toTextScanError(error: unknown): TextScanError {
    const httpError = error instanceof HttpErrorResponse ? error : undefined;
    const body = (httpError?.error ?? {}) as Record<string, unknown>;

    const rawStatus = body[TEXT_SCAN_STATUS_KEY];
    const textScanStatus = typeof rawStatus === 'string' ? (rawStatus.toUpperCase() as FileTextDataStatus) : 'UNKNOWN';

    const rawMessage = body['detail'] ?? body['title'];
    const message = typeof rawMessage === 'string' ? rawMessage : 'OCR search failed.';

    return {
      textScanStatus,
      httpStatus: httpError?.status,
      message,
      cause: error,
    };
  }
}
