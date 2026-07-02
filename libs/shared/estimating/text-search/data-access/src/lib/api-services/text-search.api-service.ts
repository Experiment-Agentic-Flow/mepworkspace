import { Injectable, inject } from '@angular/core';
import { FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { Observable } from 'rxjs';
import { TextSearchFacade } from '../+state/text-search.facade';

@Injectable({
  providedIn: 'root',
})
export class TextSearchApiService {
  private readonly textSearchFacade = inject(TextSearchFacade);

  readonly isTextSearchEnabled = this.textSearchFacade.isTextSearchEnabled;

  searchDrawing(drawingId: string, fileKey: string, query: string): Observable<FileSearchMatch[]> {
    return this.textSearchFacade.searchDrawing(drawingId, fileKey, query);
  }

  clearTextSearch(): void {
    this.textSearchFacade.clearTextSearch();
  }

  countAllDrawings(query: string): Observable<FileCountResult[]> {
    return this.textSearchFacade.countAllDrawings(query);
  }

  clearAllDrawingsTextSearch(): void {
    this.textSearchFacade.clearAllDrawingsTextSearch();
  }
}