import { Injectable } from '@angular/core';
import * as ResultsFilterActions from './results-filter.actions';
import * as ResultsFilterQuery  from './results-filter.selectors';
import { ScopedStore } from '../scope/scoped.store';

@Injectable()
export class ResultsFilterFacade {
  isPanelOpen$ = this.store.select(ResultsFilterQuery.getResultsFilterPanelOpen);

  constructor(private store: ScopedStore) {}

  openResultsFilterPanel() {
    this.store.dispatch(ResultsFilterActions.toggleResultsFilterPanelOpen({ isOpen: true }));
  }

  closeResultsFilterPanel() {
    this.store.dispatch(ResultsFilterActions.toggleResultsFilterPanelOpen({ isOpen: false }));
  }
}
