import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromRequisitions from './requisitions.reducer';
import { Actions, ofType } from '@ngrx/effects';
import * as RequisitionsActions from './requisitions.actions';
import {
  RequisitionStatuses,
} from '@hcworkspace/sxmobile/requisitions/model';
import { requisitionsQuery } from './requisitions.selectors';

@Injectable()
export class SxmobileRequisitionsFacade {

  getRequisitionItems$ = this.store.select(requisitionsQuery.getAllRequisitions);
  isRequisitionsLoadSuccess$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionsSuccess));
  isRequisitionsLoadFailure$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionsFailure));

  constructor(
    protected store: Store<fromRequisitions.RequisitionsPartialState>,
    protected actions$: Actions
  ) {}

  loadRequisitions(status: RequisitionStatuses, pageSize: number, pageNumber: number) {
    this.store.dispatch(RequisitionsActions.loadRequisitions({ status, pageNumber, pageSize }));
  }
}
