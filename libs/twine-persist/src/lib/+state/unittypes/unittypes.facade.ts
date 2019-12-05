import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnittypesPartialState } from './unittypes.reducer';
import { unittypesQuery } from './unittypes.selectors';
import { LoadUnittypes, ClearUnitTypes } from './unittypes.actions';

@Injectable()
export class UnittypesFacade {
  loaded$ = this.store.pipe(select(unittypesQuery.getLoaded));
  allUnittypes$ = this.store.pipe(select(unittypesQuery.getAllUnittypes));
  selectedUnittypes$ = this.store.pipe(select(unittypesQuery.getSelectedUnittypes));

  constructor(private store: Store<UnittypesPartialState>) {}

  loadAllUnitTypes() {
    this.store.dispatch(new LoadUnittypes());
  }

  clearUnitTypes() {
    this.store.dispatch(new ClearUnitTypes());
  }
}
