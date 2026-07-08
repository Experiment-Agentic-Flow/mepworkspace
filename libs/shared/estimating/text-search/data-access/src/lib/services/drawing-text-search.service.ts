import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
// import { TEXT_SEARCH_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:   GET /text-lines/bounding-boxes?fileKey={fileKey}&query={query}  → FileTextSearchResult[]
 *  - Count all:     GET /text-lines/counts?estimateId={id}&query={query}            → FileCountResult[]
 *  - Extract text:  POST /text-lines/extraction with body { fileKey }               → void (triggers indexing)
 *
 * Response codes for bounding-boxes:
 *  - 200: Success with results
 *  - 202: Extraction started/in progress (poll again later)
 *  - 204: No content (no matches found)
 *  - 400, 401, 422: Errors
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingTextSearchService {
  private readonly patternBaseUri = inject<string>(PATTERN_BASE_URI);
  private readonly httpClient = inject(HttpClient);
   private static readonly REINDEX_MOCK_EXTRACTION_MS = 4000;

  searchDrawing(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<FileTextSearchResult[]>(`${this.patternBaseUri}/text-lines/bounding-boxes`, {
      params,
      observe: 'response',
    }).pipe(
      switchMap((response: HttpResponse<FileTextSearchResult[]>) => {
        // 204 No Content = drawing not indexed, trigger extraction
        if (response.status === 204) {
          const notIndexedError = {
            status: 204,
            error: {
              errorCode: 'DRAWING_TEXT_NOT_INDEXED',
              message: 'Drawing text has not been indexed yet. Text extraction required.',
            },
          };
          return throwError(() => notIndexedError);
        }
        // 200 with empty body = no matches found (indexed but no results)
        if (!response.body || response.body.length === 0) {
          return of([]);
        }
        return of(response.body);
      }),
      catchError((error: unknown) => {
        // 202 Accepted = extraction in progress, need to poll
        if (error instanceof Object && 'status' in error && error.status === 202) {
          const notReadyError = {
            status: 202,
            error: {
              errorCode: 'TEXT_NOT_READY',
              message: 'Text extraction is in progress.',
            },
          };
          return throwError(() => notReadyError);
        }
        return throwError(() => error);
      })
    );
  }

  countAllDrawings(estimateId: string, query: string): Observable<FileCountResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<FileCountResult[]>(`${this.patternBaseUri}/text-lines/counts`, { params });
  }

  /**
   * Triggers text extraction/indexing for a single drawing.
   * This is called when a search fails due to the drawing not being indexed yet.
   *
   * @param estimateId Estimate ID for the extraction request.
   * @param pngPath Drawing.pngPath — the file to extract text from.
   * @param pdfPath Drawing.pdfPath — optional PDF path for extraction.
   */
  triggerTextExtraction(estimateId: string, pngPath: string, pdfPath?: string | null): Observable<void> {
    // DEV/TEST: For reindex mock flow, simulate asynchronous indexing completion.
    const activeKey = `reindex-mock-active-${pngPath}`;
    const doneKey = `reindex-extraction-done-${pngPath}`;
    const readyAtKey = `reindex-extraction-ready-at-${pngPath}`;

    if (sessionStorage.getItem(activeKey) === 'true') {
      if (sessionStorage.getItem(doneKey) === 'true') {
        return of(void 0);
      }

      if (!sessionStorage.getItem(readyAtKey)) {
        sessionStorage.setItem(
          readyAtKey,
          String(Date.now() + DrawingTextSearchService.REINDEX_MOCK_EXTRACTION_MS)
        );
      }

      return of(void 0);
    }

    const body = {
      EstimateId: estimateId,
      DrawingPathMaps: [
        {
          PngPath: pngPath,
          PdfPath: pdfPath ?? '',
        },
      ],
    };

    return this.httpClient.post<void>(`${this.patternBaseUri}/text-lines/extraction`, body).pipe(
      catchError((error: unknown) => {
        // 202 Accepted is expected - extraction has been queued/started.
        // 409 Conflict is expected when extraction is already in progress or queued.
        // Both are not failures — extraction has been triggered successfully.
        if (error instanceof Object && 'status' in error && (error.status === 202 || error.status === 409)) {
          return of(void 0);
        }
        // Other errors should fail the extraction trigger.
        return throwError(() => error);
      })
    );
  }
}
