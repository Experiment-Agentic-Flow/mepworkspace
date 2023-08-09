import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
//import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'any' })
export class HvacTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffContentSelected(contentItem: ContentItem) {
    this.store.dispatch(HvacTakeoffAction.contentSelected({ contentItem }));
  }

  takeoffCommitted() {
    this.store.dispatch(HvacTakeoffAction.takeoffCommitted());
  }
}
