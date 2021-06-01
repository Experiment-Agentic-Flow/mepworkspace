import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from '../+state/content-search.actions';
import { contentSearchQuery } from '../+state/content-search.selectors';

@Injectable({ providedIn: 'root' })
export class SearchFilterFacade {
  isLoadingfilters$ = this.store.select(contentSearchQuery.getIsLoadingFilters);
  filterCategories$ = this.store.select(contentSearchQuery.getFilterCategories);
  selectedFilterCategories$ = this.store.select(contentSearchQuery.getSelectedFilterCategories);

  constructor(private store: Store<ContentSearchPartialState>) {}

  loadFilterCategories() {
    this.store.dispatch(ContentSearchActions.loadFilterCategories());
  }

  updateSelectedFilters(filterIds: string[]) {
    this.store.dispatch(ContentSearchActions.updatedSelectedFilters(filterIds));
  }
}
