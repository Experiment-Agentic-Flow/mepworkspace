import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from '../+state/content-search.actions';
import { contentSearchQuery } from '../+state/content-search.selectors';

@Injectable({ providedIn: 'root' })
export class ContentSearchFacade {
  searchTerm$ = this.store.select(contentSearchQuery.getSearchTerm);
  searchResults$ = this.store.select(contentSearchQuery.getSearchResults);
  isSearching$ = this.store.select(contentSearchQuery.getIsSearching);
  selectedSearchResults$ = this.store.select(contentSearchQuery.getSelectedSearchResults);
  totalCount$ = this.store.select(contentSearchQuery.getTotalCount);
  pageNumber$ = this.store.select(contentSearchQuery.getPageNumber);
  filterCategories$ = this.store.select(contentSearchQuery.getFilterCategories);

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

  loadFilterCategories() {
    this.store.dispatch(ContentSearchActions.loadFilterCategories());
  }
}
