import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffFacade {
  activated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  getSelectedEstimateLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedEstimateLineItem);
  isItemAdded$ = this.store.select(estimateTakeoffQuery.getIsItemAdded);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  addEstimateLineItem(estimateItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.addEstimateLineItem ({ estimateLineItem: estimateItem }));
  }

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  setSelectedEstimateLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItem({ item }));
  }

  resetSelectedEstimateLineItem() {
    this.store.dispatch(EstimateTakeoffActions.resetSelectedEstimateLineItem());
  }

  fetchLuckinsItemPrice(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.fetchLuckinsItemPrice({ item }));
  }
}
