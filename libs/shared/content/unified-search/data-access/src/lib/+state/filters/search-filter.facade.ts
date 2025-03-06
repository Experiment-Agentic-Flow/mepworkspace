import { Injectable } from '@angular/core';
import * as SearchFilterActions from './search-filter.actions';
import * as SearchFilterQuery from './search-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';

@Injectable()
export class SearchFilterFacade {
  isLoadingfilters$ = this.store.select(SearchFilterQuery.getIsLoadingFilters);
  filterCategories$ = this.store.select(SearchFilterQuery.getFilterCategories);
  selectedFilterCategories$ = this.store.select(SearchFilterQuery.getSelectedFilterCategories);
  scopeId$ = this.store.select(SearchFilterQuery.getScopeId);

  constructor(private store: ScopedStore) {}

  updateSelectedFilterCategories(filterIds: string[]) {
    this.store.dispatch(SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: filterIds }));
  }
}
