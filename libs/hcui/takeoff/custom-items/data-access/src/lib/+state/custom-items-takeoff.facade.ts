import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);

  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  measureType$ = this.store.select(CustomItemsTakeoffQuery.getMeasureType);

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
