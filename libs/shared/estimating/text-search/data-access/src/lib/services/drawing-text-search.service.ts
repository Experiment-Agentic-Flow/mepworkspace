import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
import { Observable } from 'rxjs';

/**
 * HTTP client for the OCR text-search endpoints.
 *
 * Endpoints:
 *  - Per drawing:   GET /text-lines/bounding-boxes?fileKey={fileKey}&query={query}  → FileTextSearchResult[]
 *  - Count all:     GET /text-lines/counts?estimateId={id}&query={query}            → FileCountResult[]
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingTextSearchService {
  private readonly patternBaseUri = inject<string>(PATTERN_BASE_URI);
  private readonly httpClient = inject(HttpClient);

  searchDrawing(fileKey: string, query: string): Observable<FileTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<FileTextSearchResult[]>(`${this.patternBaseUri}/text-lines/bounding-boxes`, { params });
  }

  countAllDrawings(estimateId: string, query: string): Observable<FileCountResult[]> {
    const params = new HttpParams().set('estimateId', estimateId).set('query', query);
    return this.httpClient.get<FileCountResult[]>(`${this.patternBaseUri}/text-lines/counts`, { params });
  }
}
