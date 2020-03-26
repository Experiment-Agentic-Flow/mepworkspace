import { Injectable } from '@angular/core';

import { Store, select } from '@ngrx/store';

import { AppconfigPartialState } from './appconfig.reducer';
import { SetNavMenuExpand } from './appconfig.actions';
import { appconfigQuery } from './appconfig.selectors';

@Injectable()
export class AppconfigFacade {
  // loaded$ = this.store.pipe(select(appconfigQuery.getLoaded));
  // allAppconfig$ = this.store.pipe(select(appconfigQuery.getAllAppconfig));
  // selectedAppconfig$ = this.store.pipe(select(appconfigQuery.getSelectedAppconfig));
  navMenuExpand$ = this.store.pipe(select(appconfigQuery.getIsExpand));

  constructor(private store: Store<AppconfigPartialState>) { }

  // loadAll() {
  //   this.store.dispatch(new LoadAppconfig());
  // }

  setNavMenuExpand(isExpand: boolean) {
    this.store.dispatch(new SetNavMenuExpand(isExpand));
  }
}
