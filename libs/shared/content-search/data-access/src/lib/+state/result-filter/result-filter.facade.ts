import { Injectable } from '@angular/core';
import * as ResultFilterActions from './result-filter.actions';
import * as ResultFilterQuery from './result-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';
import { ResultFilterCategory } from '../../models/result-filter-category';
import { take } from 'rxjs/operators';

@Injectable()
export class ResultFilterFacade {
  filterCategories$ = this.store.select(ResultFilterQuery.getResultFilterCategories);
  isPanelOpen$ = this.store.select(ResultFilterQuery.getResultFilterPanelOpen);
  isResultFiltersLoading$ = this.store.select(ResultFilterQuery.getIsResultFiltersLoading);
  selectedFilterCategories$ = this.store.select(ResultFilterQuery.getSelectedResultFilterCategories);

  constructor(private store: ScopedStore) {}

  resultFiltersApplied(filterCategories: Array<ResultFilterCategory>) {
    this.store.dispatch(ResultFilterActions.resultFiltersApplied({ filterCategories }));
  }

  closeResultFilterPanel() {
    this.store.dispatch(ResultFilterActions.closeResultFilterPanel());
  }

  loadResultFilters() {
    this.store.dispatch(ResultFilterActions.loadResultFilters());
  }

  openResultFilterPanel() {
    this.store.dispatch(ResultFilterActions.openResultFilterPanel());
  }

  clearFiltersApplied() {
    this.store.dispatch(ResultFilterActions.clearFiltersApplied());
  }

  clearSelectedFilter(selectedFilter: string) {
    this.store.dispatch(ResultFilterActions.clearSelectedFilter({ selectedFilter }));
  }
}
