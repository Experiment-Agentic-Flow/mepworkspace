import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadPipingItems } from './summary.actions';

@Injectable()
export class SummaryFacade {
  
  loaded$ = this.store.pipe(select(summaryQuery.getLoaded));
  pipingItems$ = this.store.pipe(select(summaryQuery.getPipingItems));

  constructor(private store: Store<SummaryPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadPipingItems());
  }
}
