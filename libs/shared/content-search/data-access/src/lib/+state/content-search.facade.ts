import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from '../+state/content-search.actions';
import { contentSearchQuery } from '../+state/content-search.selectors';
import { of, EMPTY } from 'rxjs';
import { withLatestFrom, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentSearchFacade {
  searchTerm$ = this.store.select(contentSearchQuery.getSearchTerm);
  searchResults$ = this.store.select(contentSearchQuery.getSearchResults);
  isSearching$ = this.store.select(contentSearchQuery.getIsSearching);
  selectedSearchResults$ = this.store.select(contentSearchQuery.getSelectedSearchResults);
  totalCount$ = this.store.select(contentSearchQuery.getTotalCount);
  pageNumber$ = this.store.select(contentSearchQuery.getPageNumber);

  constructor(private store: Store<ContentSearchPartialState>) { }

  updateSearchTerm(searchTerm: string) {
    this.store.dispatch(ContentSearchActions.updateSearchTerm(searchTerm));
  }

  gotoPage(pageNumber: number, pageSize: number) {
    this.store.dispatch(ContentSearchActions.loadPagedSearchResults({ pageNumber, pageSize }));
  }

  cancelSearch() {
    this.store.dispatch(ContentSearchActions.cancelSearch());
  }

  searchResultsSelected(itemKeys: any[]) {
    this.store.dispatch(ContentSearchActions.searchResultsSelected(itemKeys));
  }
}
