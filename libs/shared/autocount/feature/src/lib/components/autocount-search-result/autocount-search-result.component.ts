import { Component, EventEmitter, Output, OnDestroy } from '@angular/core';
import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-autocount-search-result',
  templateUrl: './autocount-search-result.component.html',
  styleUrls: ['./autocount-search-result.component.scss'],
})
export class AutoCountSearchResultComponent implements OnDestroy {
  @Output() close = new EventEmitter();
  searchResult$: Observable<SearchResult>;
  dateTimeFormat: string;
  private searchResults$: Observable<SearchResult[]>;
  private readonly unsubscribe = new Subject();
  

  constructor(private autocountFacade: AutocountFacade, private translocoService: TranslocoService) {
    this.searchResults$ = this.autocountFacade.activeDrawingSearches$;
    this.dateTimeFormat = this.translocoService.translate('dateTimeFormat');
  }

  onClose() {
    this.close.emit();
  }

  init(searchId: string) {
    this.searchResult$ = this.searchResults$.pipe(
      takeUntil(this.unsubscribe),
      map((items) => items.find((item) => item.searchId === searchId))
    );
  }

  isValidDate(date: string): boolean {
    return date && !isNaN(new Date(date).getDate());
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
