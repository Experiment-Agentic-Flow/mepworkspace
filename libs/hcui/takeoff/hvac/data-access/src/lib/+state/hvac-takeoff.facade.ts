import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Injectable({ providedIn: 'any' })
export class HvacTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(HvacTakeoffAction.contentSelected({ content }));
  }
}
