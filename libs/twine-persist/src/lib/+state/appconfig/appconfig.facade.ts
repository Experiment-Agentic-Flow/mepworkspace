import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { AppconfigPartialState } from './appconfig.reducer';
import { appconfigQuery } from './appconfig.selectors';
import { LoadAppconfig, SetNavMenuExpand } from './appconfig.actions';

@Injectable()
export class AppconfigFacade {
  loaded$ = this.store.pipe(select(appconfigQuery.getLoaded));
  allAppconfig$ = this.store.pipe(select(appconfigQuery.getAllAppconfig));
  selectedAppconfig$ = this.store.pipe(select(appconfigQuery.getSelectedAppconfig));
  navMenuExpand$ = this.store.pipe(select(appconfigQuery.getIsExpand));

  constructor(private store: Store<AppconfigPartialState>) { }

  loadAll() {
    this.store.dispatch(new LoadAppconfig());
  }

  setNavMenuExpand(isExpand: boolean) {
    this.store.dispatch(new SetNavMenuExpand(isExpand));
  }
}
