import { Injectable } from '@angular/core';
import * as ResultFilterActions from './result-filter.actions';
import * as ResultFilterQuery from './result-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';

@Injectable()
export class ResultFilterFacade {
  filterCategories$ = this.store.select(ResultFilterQuery.getResultFilterCategories);
  isPanelOpen$ = this.store.select(ResultFilterQuery.getResultFilterPanelOpen);
  isResultFiltersLoading$ = this.store.select(ResultFilterQuery.getIsResultFiltersLoading);

  constructor(private store: ScopedStore) {}

  openResultFilterPanel() {
    this.store.dispatch(ResultFilterActions.openResultFilterPanel());
  }

  closeResultFilterPanel() {
    this.store.dispatch(ResultFilterActions.closeResultFilterPanel());
  }

  loadResultFilters() {
    this.store.dispatch(ResultFilterActions.loadResultFilters());
  }
}
