import { Injectable } from '@angular/core';

import { Store, select } from '@ngrx/store';

import { AppconfigPartialState } from './appconfig.reducer';
import { SetNavMenuExpand } from './appconfig.actions';
import { appconfigQuery } from './appconfig.selectors';

@Injectable()
export class AppconfigFacade {
  navMenuExpand$ = this.store.pipe(select(appconfigQuery.getIsExpand));

  constructor(private store: Store<AppconfigPartialState>) { }

  setNavMenuExpand(isExpand: boolean) {
    this.store.dispatch(new SetNavMenuExpand(isExpand));
  }
}
