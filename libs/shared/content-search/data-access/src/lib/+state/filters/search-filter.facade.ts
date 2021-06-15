import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentSearchPartialState } from '../content-search.reducer';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchFilterQuery  from './search-filter.selectors';

@Injectable({ providedIn: 'root' })
export class SearchFilterFacade {
  isLoadingfilters$ = this.store.select(SearchFilterQuery.getIsLoadingFilters);
  filterCategories$ = this.store.select(SearchFilterQuery.getFilterCategories);
  selectedFilterCategories$ = this.store.select(SearchFilterQuery.getSelectedFilterCategories);

  constructor(private store: Store<ContentSearchPartialState>) {}

  updateSelectedFilterCategories(filterIds: string[]) {
    this.store.dispatch(SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: filterIds }));
  }
}
