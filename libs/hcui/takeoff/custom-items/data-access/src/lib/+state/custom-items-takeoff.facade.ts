import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import * as CustomItemsTakeoffQuery from './custom-items-takeoff.selectors';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  measureType$ = this.store.select(CustomItemsTakeoffQuery.getMeasureType);

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
