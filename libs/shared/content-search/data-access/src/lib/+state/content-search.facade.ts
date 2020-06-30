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

  constructor(private store: Store<ContentSearchPartialState>) { }

  updateSearchTerm(searchTerm: string) {
    this.store.dispatch(ContentSearchActions.updateSearchTerm(searchTerm));
  }

  gotoPage(pageNumber: number, pageSize: number) {
    console.log('ContentSearchFacade.gotoPage() : pageNumber =', pageNumber, 'pageSize =', pageSize); //!!!
    this.store.dispatch(ContentSearchActions.gotoPage({ pageNumber, pageSize }));
  }

  cancelSearch() {
    this.store.dispatch(ContentSearchActions.cancelSearch());
  }
}
