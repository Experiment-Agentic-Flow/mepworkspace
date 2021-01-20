import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { EstimateLineItem } from '../models/estimate-line-item';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffFacade {
  activated$ = this.store.select(estimateTakeoffQuery.getEstimateTakeoffActivated);
  isAddTakeoffItemSliderOpened$ = this.store.select(estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened);
  getSelectedEstimateLineItem$ = this.store.select(estimateTakeoffQuery.getSelectedEstimateLineItem);

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }

  setSelectedEstimateLineItem(item: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.setSelectedEstimateLineItem({ item }));
  }
}
