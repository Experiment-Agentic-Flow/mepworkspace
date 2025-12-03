import { Injectable } from '@angular/core';
import { ScopedStore } from '../scope/scoped.store';
import * as SearchActions from './search.actions';
import * as SearchQuery from './search.selectors';

@Injectable()
export class SearchFacade {
  searchTerm$ = this.store.select(SearchQuery.getSearchTerm);
  pageSize$ = this.store.select(SearchQuery.getPageSize);
  searchResults$ = this.store.select(SearchQuery.getSearchResults);
  isSearching$ = this.store.select(SearchQuery.getIsSearching);
  selectedSearchResults$ = this.store.select(SearchQuery.getSelectedSearchResults);
  totalResultsCount$ = this.store.select(SearchQuery.getTotalResultsCount);
  pageNumber$ = this.store.select(SearchQuery.getPageNumber);
  searchFailed$ = this.store.select(SearchQuery.getSearchFailed);
  searchResultsCleared$ = this.store.select(SearchQuery.getSearchResultsCleared);
  resultDetails$ = this.store.select(SearchQuery.getResultDetails);

  constructor(private store: ScopedStore) {}

  updateSearchTerm(searchTerm: string) {
    this.store.dispatch(SearchActions.searchTermUpdated({ searchTerm }));
  }

  updatePageSize(pageSize: number) {
    this.store.dispatch(SearchActions.pageSizeUpdated({ pageSize }));
  }

  updatePageNumber(pageNumber: number, pageSize: number) {
    this.store.dispatch(SearchActions.searchResultsPageChanged({ pageNumber, pageSize }));
  }

  clearState() {
    this.store.dispatch(SearchActions.clearState());
  }

  updateSelectedSearchResults(itemKeys: { id: string }[]) {
    this.store.dispatch(SearchActions.searchResultsSelected(itemKeys));
  }

  clearSelectedSearchResults() {
    this.store.dispatch(SearchActions.clearSearchResultsKeys());
  }

  loadResultDetails(itemId: string) {
    this.store.dispatch(SearchActions.loadResultDetails({ itemId }));
  }
}
