import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsPartialState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import { LoadUnits } from './units.actions';

@Injectable()
export class UnitsFacade {
  loaded$ = this.store.pipe(select(unitsQuery.getLoaded));
  allUnits$ = this.store.pipe(select(unitsQuery.getAllUnits));
  selectedUnits$ = this.store.pipe(select(unitsQuery.getSelectedUnits));

  constructor(private store: Store<UnitsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadUnits());
  }
}
