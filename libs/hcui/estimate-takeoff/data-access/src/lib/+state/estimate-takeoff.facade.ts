import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';

@Injectable()
export class EstimateTakeoffFacade {
  activated$ = this.store.pipe(select(EstimateTakeoffSelectors.getEstimateTakeoffActivated));
  isAddTakeoffItemSliderOpened$ = this.store.pipe(select(EstimateTakeoffSelectors.getIsAddTakeoffItemSliderOpened));

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

  toggleAddTakeoffItemSlider(opened: boolean) {
    this.store.dispatch(EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened }));
  }
}
