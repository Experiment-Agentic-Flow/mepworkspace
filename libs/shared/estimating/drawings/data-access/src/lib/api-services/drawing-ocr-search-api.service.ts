import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { OcrTextSearchResult } from '@hcworkspace/shared/estimating/drawings/model';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Observable } from 'rxjs';

/**
 * HTTP client for the OCR text-search endpoint.
 *
 * Queries text-line bounding boxes matching the given query for a specific drawing file.
 * Endpoint: GET /text-lines/bboxes?fileKey={fileKey}&query={query}
 *
 * @param fileKey  The file key identifying the drawing (corresponds to Drawing.pngPath).
 * @param query    The text to search for.
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingOcrSearchApiService {
  constructor(
    @Inject(DRAWINGS_BASE_URI) private readonly drawingsBaseUri: string,
    private readonly httpClient: HttpClient
  ) {}

  searchDrawingOcr(fileKey: string, query: string): Observable<OcrTextSearchResult[]> {
    const params = new HttpParams().set('fileKey', fileKey).set('query', query);
    return this.httpClient.get<OcrTextSearchResult[]>(`${this.drawingsBaseUri}/text-lines/bboxes`, { params });
  }
}
