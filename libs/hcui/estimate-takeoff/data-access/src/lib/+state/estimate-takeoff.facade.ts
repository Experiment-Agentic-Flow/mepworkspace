import { EstimateLineItem } from './../models/estimate-line-item';
import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffFacade {
  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}
  activated$ = this.store.select(EstimateTakeoffSelectors.getEstimateTakeoffActivated);

  addItem(estimateItem: EstimateLineItem) {
    this.store.dispatch(EstimateTakeoffActions.addItem({ estimateLineItem: estimateItem }));
  }
  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }
}
