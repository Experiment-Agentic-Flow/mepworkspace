import { Injectable } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffPartialState } from './custom-items-takeoff.reducer';
import { customItemsTakeoffQuery } from './custom-items-takeoff.selectors';

@Injectable({ providedIn: 'root' })
export class CustomItemsTakeoffFacade {
  contentSize$ = this.store.select(customItemsTakeoffQuery.getContentSize);

  constructor(private store: Store<CustomItemsTakeoffPartialState>) {}

  takeoffContentSelected(content: EstimateLineItem) {
    this.store.dispatch(CustomItemsTakeoffAction.contentSelected({ content }));
  }
}
