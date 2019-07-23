import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { WbsItemsPartialState } from './wbs-items.reducer';
import { wbsItemsQuery } from './wbs-items.selectors';
import { LoadWbsItems } from './wbs-items.actions';

@Injectable()
export class WbsItemsFacade {
  loaded$ = this.store.pipe(select(wbsItemsQuery.getLoaded));
  allWbsItems$ = this.store.pipe(select(wbsItemsQuery.getAllWbsItems));
  selectedWbsItems$ = this.store.pipe(select(wbsItemsQuery.getSelectedWbsItems));

  constructor(private store: Store<WbsItemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadWbsItems());
  }
}
