import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  contentSize$ = this.store.select(CustomItemsTakeoffSelectors.getContentSize);
  measureType$ = this.store.select(CustomItemsTakeoffSelectors.getMeasureType);

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
