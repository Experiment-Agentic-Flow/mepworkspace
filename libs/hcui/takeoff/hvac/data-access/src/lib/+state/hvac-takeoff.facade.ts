import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';

@Injectable({ providedIn: 'any' })
export class HvacTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffContentSelected(catalog: string, itemId: string) {
    this.store.dispatch(HvacTakeoffAction.contentSelected({ catalog, itemId }));
  }

  takeoffCommitted() {
    this.store.dispatch(HvacTakeoffAction.takeoffCommitted());
  }
}
