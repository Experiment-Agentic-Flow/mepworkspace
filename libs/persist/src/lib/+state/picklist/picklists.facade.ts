import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { PicklistsPartialState } from './picklists.reducer';
import { picklistsQuery } from './picklists.selectors';
import { LoadPicklists } from './picklists.actions';

@Injectable()
export class PicklistsFacade {
  loaded$ = this.store.pipe(select(picklistsQuery.getLoaded));
  allPicklists$ = this.store.pipe(select(picklistsQuery.getAllPicklists));
  selectedPicklists$ = this.store.pipe(select(picklistsQuery.getSelectedPicklists));

  constructor(private store: Store<PicklistsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadPicklists());
  }
}
