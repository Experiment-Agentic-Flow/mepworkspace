import { Component, EventEmitter, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Match, SearchResult, DrawResults } from '@hcworkspace/shared/autocount/model';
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
  @Output() reviewOnDrawing: EventEmitter<DrawResults> = new EventEmitter<DrawResults>();
  @Output() drawAutoCountResults: EventEmitter<DrawResults> = new EventEmitter<DrawResults>();
  searchResult$: Observable<SearchResult>;
  filteredMatches: Match[] = [];
  dateTimeFormat: string;
  remainingSelectionCount = 0;
  ignoreCounted = false;
  allResultsSelected = false;
  private searchResults$: Observable<SearchResult[]>;
  private searchResult: SearchResult;
  private currentSearchConfidence = 1;
  private currentConfidence = 1;

  constructor(private autocountFacade: AutocountFacade, private translocoService: TranslocoService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  onClose() {
    this.close.emit();
  }

  init(searchId: string) {
    this.searchResult$ = this.searchResults$.pipe(map((items) => items.find((item) => item.searchId === searchId)));

    this.searchResult$.pipe(take(1)).subscribe((searchResult) => {
      if (!searchResult) {
        return;
      }

      this.searchResult = searchResult;

      this.currentSearchConfidence = searchResult.confidence * 100;

      searchResult.matches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0));

      searchResult.matches.forEach((match) => (match.selected = true));
      this.allResultsSelected = true;

      this.remainingSelectionCount = searchResult.matches.length; // TODO: will be updated in a future story

      this.filteredMatches = searchResult.matches.filter((match) => !(this.ignoreCounted && match.counted));

      if (this.currentSearchConfidence !== this.currentConfidence) {
        this.onChangedSearchConfidence(this.currentConfidence);
      }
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
    const reviewResults: DrawResults = {
      searchId: this.searchResult.searchId,
      matches: this.filteredMatches,
      ignoreCounted: this.ignoreCounted
    };
    this.reviewOnDrawing.emit(reviewResults);
  }

  formatConfidence(value: number) {
    return value + '%';
  }

  onChangedSearchConfidence(confidence: number) {
    this.filteredMatches = this.searchResult.matches.filter((match) => {
      const matchConfidence = match.confidence * 100;
      return !(this.ignoreCounted && match.counted) && matchConfidence >= confidence;
    });
  }

  onDrawSearchResults() {
    const selectedMatches = this.filteredMatches.filter((match) => match.selected === true);
    if (Array.isArray(selectedMatches) && selectedMatches.length) {
      const drawResults: DrawResults = {
        searchId: this.searchResult.searchId,
        matches: selectedMatches,
        ignoreCounted: this.ignoreCounted
      }
      this.drawAutoCountResults.emit(drawResults);
      this.close.emit();
    }
  }
}
