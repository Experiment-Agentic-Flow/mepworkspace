import { Injectable } from '@angular/core';
import * as ResultFilterActions from './result-filter.actions';
import * as ResultFilterQuery from './result-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class ResultFilterFacade {
  filterCategories$ = this.store.select(ResultFilterQuery.getResultFilterCategories);
  isPanelOpen$ = this.store.select(ResultFilterQuery.getResultFilterPanelOpen);
  isResultFiltersLoading$ = this.store.select(ResultFilterQuery.getIsResultFiltersLoading);

  constructor(private store: ScopedStore) {}

  toggleResultFilterPanelOpen(isOpen: boolean) {
    if(!isOpen) {
      this.store.dispatch(ResultFilterActions.resultFilterPanelClosed());  
    }
    this.store.dispatch(ResultFilterActions.toggleResultFilterPanelOpen({ isOpen }));
  }

  loadResultFilters() {
    this.store.dispatch(ResultFilterActions.loadResultFilters());
  }
}
