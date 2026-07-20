import { Injectable, inject } from '@angular/core';
import {
  FileCountResult,
  FileSearchMatch,
  TextSearchHighlight,
} from '@hcworkspace/shared/estimating/text-search/model';
import { Observable } from 'rxjs';
import { TextSearchFacade } from '../+state/text-search.facade';

@Injectable({
  providedIn: 'root',
})
export class TextSearchApiService {
  private readonly textSearchFacade = inject(TextSearchFacade);

  readonly isTextSearchEnabled = this.textSearchFacade.isTextSearchEnabled;
  readonly isSearchTextVisible = this.textSearchFacade.isSearchTextVisible;
  readonly textSearchHighlights = this.textSearchFacade.textSearchHighlights;
  readonly activeTextHighlightIndex = this.textSearchFacade.activeTextHighlightIndex;
  readonly isTextScanningInProgress = this.textSearchFacade.isTextScanningInProgress;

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

  toggleSearchText(): void {
    this.textSearchFacade.toggleSearchText();
  }

  closeSearchText(): void {
    this.textSearchFacade.closeSearchText();
  }

  highlightTextSearchResults(highlights: TextSearchHighlight[], activeIndex: number): void {
    this.textSearchFacade.highlightTextSearchResults(highlights, activeIndex);
  }

  clearTextSearchHighlights(): void {
    this.textSearchFacade.clearTextSearchHighlights();
  }
}
