import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsystemsPartialState } from './unitsystems.reducer';
import { unitsystemsQuery } from './unitsystems.selectors';
import { LoadUnitsystems, ClearUnitSystems } from './unitsystems.actions';

@Injectable()
export class UnitsystemsFacade {
  loaded$ = this.store.pipe(select(unitsystemsQuery.getLoaded));
  allUnitsystems$ = this.store.pipe(select(unitsystemsQuery.getAllUnitsystems));
  selectedUnitsystems$ = this.store.pipe(select(unitsystemsQuery.getSelectedUnitsystems));

  constructor(private store: Store<UnitsystemsPartialState>) {}

  loadAllUnitSystems() {
    this.store.dispatch(new LoadUnitsystems());
  }

  clearUnitSystems() {
    this.store.dispatch(new ClearUnitSystems());
  }
}
