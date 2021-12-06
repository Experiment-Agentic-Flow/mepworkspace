import { Component, EventEmitter, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Match, SearchResult, ReviewResults } from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent {
  @Output() close = new EventEmitter();
  @Output() reviewOnDrawing: EventEmitter<ReviewResults> = new EventEmitter<ReviewResults>();
  searchResult$: Observable<SearchResult>;
  filteredMatches: Match[] = [];
  dateTimeFormat: string;
  remainingSelectionCount = 0;
  ignoreCounted = false;
  allResultsSelected = false;
  private searchResults$: Observable<SearchResult[]>;
  private searchId: string;

  constructor(private autocountFacade: AutocountFacade, private translocoService: TranslocoService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  onClose() {
    this.close.emit();
  }

  init(searchId: string) {
    this.searchId = searchId;
    this.searchResult$ = this.searchResults$.pipe(map((items) => items.find((item) => item.searchId === searchId)));

    this.searchResult$.pipe(take(1)).subscribe((searchResult) => {
      if (!searchResult) {
        return;
      }

      searchResult.matches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));

      searchResult.matches.forEach((match) => (match.selected = true));
      this.allResultsSelected = true;

      this.remainingSelectionCount = searchResult.matches.length; // TODO: will be updated in a future story

      this.filteredMatches = searchResult.matches.filter(
        (match) => !(searchResult.matches && this.ignoreCounted && match.counted)
      );
    });
  }

  selectAll(state: boolean) {
    this.filteredMatches.forEach((match) => {
      match.selected = state;
    });
  }

  isValidDate(date: string): boolean {
    return date && !isNaN(new Date(date).getDate());
  }

  onReviewOnDrawing() {
    const drawReviewResults: ReviewResults = {
      searchId: this.searchId,
      matches: this.filteredMatches,
    };
    this.reviewOnDrawing.emit(drawReviewResults);
  }
}
