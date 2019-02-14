import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { SummaryPartialState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';
import { LoadPipingItems } from './summary.actions';

@Injectable()
export class SummaryFacade {

  pipingItemsLoaded$ = this.store.pipe(select(summaryQuery.getPipingItemsLoaded));
  pipingItems$ = this.store.pipe(select(summaryQuery.getPipingItems));

  constructor(private store: Store<SummaryPartialState>) {}

  loadPipingItems() {
    this.store.dispatch(new LoadPipingItems());
  }
}
