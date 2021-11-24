import { Component, EventEmitter, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SearchMatches, SearchResult } from '@hcworkspace/shared/autocount/model';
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
  searchResult$: Observable<SearchResult>;
  searchMatches: SearchMatches;
  dateTimeFormat: string;
  remainingSelectionCount: number;
  private searchResults$: Observable<SearchResult[]>;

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
      if (searchResult) {
        
        this.remainingSelectionCount = searchResult.matches.length; // TODO: will be updated in a future story

        this.searchMatches = {
          name: searchResult.name,
          searchId: searchResult.searchId,
          matches: searchResult.matches,
          confidence: searchResult.confidence,
          ignoreCounted: true,
        };
      } else {
        this.searchMatches = {} as SearchMatches;
      }
    });
  }

  isValidDate(date: string): boolean {
    return date && !isNaN(new Date(date).getDate());
  }
}
