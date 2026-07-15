import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:   GET /text-lines/bounding-boxes?fileKey={fileKey}&query={query}  → FileTextSearchResult[]
 *  - Count all:     GET /text-lines/counts?estimateId={id}&query={query}            → FileCountResult[]
 *  - Scan text:     POST /text-lines/extraction with body { fileKey }               → void (triggers scanning)
 *
 * Response codes for bounding-boxes:
 *  - 200: Success with results
 *  - 202: Scanning started/in progress (poll again later)
 *  - 204: No content (no matches found)
 *  - 400, 401, 422: Errors
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingTextSearchService {
  private readonly patternBaseUri = inject<string>(PATTERN_BASE_URI);
  private readonly httpClient = inject(HttpClient);

  searchDrawing(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<FileTextSearchResult[]>(`${this.patternBaseUri}/text-lines/bounding-boxes`, {
      params,
      observe: 'response',
    }).pipe(
      switchMap((response: HttpResponse<FileTextSearchResult[]>) => {
        // 202 Accepted = scanning in progress, need to poll
        if (response.status === 202) {
          const notReadyError = {
            status: 202,
            error: {
              errorCode: 'TEXT_NOT_READY',
              message: 'Text scanning is in progress.',
            },
          };
          return throwError(() => notReadyError);
        }
        // 204 No Content = drawing not scanned, trigger scanning
        if (response.status === 204) {
          const notScannedError = {
            status: 204,
            error: {
              errorCode: 'DRAWING_TEXT_NOT_SCANNED',
              message: 'Drawing text has not been scanned yet. Text scanning required.',
            },
          };
          return throwError(() => notScannedError);
        }
        // 200 with empty body = no matches found (scanned but no results)
        if (!response.body || response.body.length === 0) {
          return of([]);
        }
        return of(response.body);
      })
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

    return this.httpClient.post<void>(`${this.patternBaseUri}/text-lines/extraction`, body).pipe(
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
}
