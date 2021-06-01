import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from '../+state/content-search.actions';
import { contentSearchQuery } from '../+state/content-search.selectors';

@Injectable({ providedIn: 'root' })
export class ContentSearchFacade {
  searchTerm$ = this.store.select(contentSearchQuery.getSearchTerm);
  pageSize$ = this.store.select(contentSearchQuery.getPageSize);
  searchResults$ = this.store.select(contentSearchQuery.getSearchResults);
  isSearching$ = this.store.select(contentSearchQuery.getIsSearching);
  selectedSearchResults$ = this.store.select(contentSearchQuery.getSelectedSearchResults);
  totalResultsCount$ = this.store.select(contentSearchQuery.getTotalResultsCount);
  pageNumber$ = this.store.select(contentSearchQuery.getPageNumber);
 
  constructor(private store: Store<ContentSearchPartialState>) { }

  updateSearchTerm(searchTerm: string) {
    this.store.dispatch(ContentSearchActions.updateSearchTerm(searchTerm));
  }

  updatePageSize(pageSize: number) {
    this.store.dispatch(ContentSearchActions.updatePageSize(pageSize));
  }

  updatePageNumber(pageNumber: number, pageSize: number) {
    this.store.dispatch(ContentSearchActions.loadPagedSearchResults({ pageNumber, pageSize }));
  }

  cancelSearch() {
    this.store.dispatch(ContentSearchActions.cancelSearch());
  }

  clearState() {
    this.store.dispatch(ContentSearchActions.clearState());
  }

  updateSelectedSearchResults(itemKeys: any[]) {
    this.store.dispatch(ContentSearchActions.searchResultsSelected(itemKeys));
  }
}
