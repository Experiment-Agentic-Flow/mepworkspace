import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffFacade {
  activated$ = this.store.pipe(select(EstimateTakeoffSelectors.getEstimateTakeoffActivated));

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}

}
