import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<any>) {}

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
