import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
//import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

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
