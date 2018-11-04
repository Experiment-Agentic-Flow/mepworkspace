import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { TakeoffState } from './takeoff.reducer';
import { takeoffQuery } from './takeoff.selectors';
import { LoadTakeoff } from './takeoff.actions';

@Injectable()
export class TakeoffFacade {
  loaded$ = this.store.select(takeoffQuery.getLoaded);
  allTakeoff$ = this.store.select(takeoffQuery.getAllTakeoff);
  selectedTakeoff$ = this.store.select(takeoffQuery.getSelectedTakeoff);

  constructor(private store: Store<{ takeoff: TakeoffState }>) {}

  loadAll() {
    this.store.dispatch(new LoadTakeoff());
  }
}
