import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';
import { TakeoffDeleteItem } from '../models/takeoff-delete-item';

import * as fromEstimateTakeoff from './estimate-takeoff.reducer';
import * as EstimateTakeoffSelectors from './estimate-takeoff.selectors';

@Injectable({
  providedIn: 'root'
})
export class EstimateTakeoffFacade {
  activated$ = this.store.pipe(select(EstimateTakeoffSelectors.getEstimateTakeoffActivated));

  constructor(private store: Store<fromEstimateTakeoff.EstimateTakeoffPartialState>) {}


  deleteTakeoff(drawingId: string, deleteId: any) {
    const data: TakeoffDeleteItem = {
      drawingId: drawingId,
      groupId: deleteId
    };
    this.store.dispatch(EstimateTakeoffActions.deleteTakeoff({payload:data}));
  }

}
