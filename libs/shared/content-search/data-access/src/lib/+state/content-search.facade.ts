import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from '../+state/content-search.actions';
import { contentSearchQuery } from '../+state/content-search.selectors';

@Injectable({ providedIn: 'root' })
export class ContentSearchFacade {
  searchTerm$ = this.store.pipe(select(contentSearchQuery.getSearchTerm));
  searchResults$ = this.store.pipe(select(contentSearchQuery.getSearchResults));

  constructor(private store: Store<ContentSearchPartialState>) {
  }

  updateSearchTerm(searchTerm: string) {
    this.store.dispatch(ContentSearchActions.updateSearchTerm(searchTerm));
  }
}

