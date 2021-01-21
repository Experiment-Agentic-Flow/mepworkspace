import { EstimateLineItem } from './../models/estimate-line-item';
import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffFacade {

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}
  activated$ = this.store.select(EstimateTakeoffSelectors.getEstimateTakeoffActivated);
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  isItemAdded$ = this.store.select(estimateTakeoffQuery.getIsItemAdded);

  addItem(estimateItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.addItem({ estimateLineItem: estimateItem }));
  }

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  createEstimateLineItem(estimateItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.createEstimateLineItem());
  }
}
