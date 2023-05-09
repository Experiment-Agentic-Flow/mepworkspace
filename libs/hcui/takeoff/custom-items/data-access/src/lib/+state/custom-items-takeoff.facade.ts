import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}
  
  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
