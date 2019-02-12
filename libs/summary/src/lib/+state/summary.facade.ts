import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadSummary } from './summary.actions';

@Injectable()
export class SummaryFacade {
  loaded$ = this.store.pipe(select(summaryQuery.getLoaded));
  allSummary$ = this.store.pipe(select(summaryQuery.getAllSummary));
  selectedSummary$ = this.store.pipe(select(summaryQuery.getSelectedSummary));

  constructor(private store: Store<SummaryPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadSummary());
  }
}
