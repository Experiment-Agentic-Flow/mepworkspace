import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromRequisitions from './requisitions.reducer';
import { Actions, ofType } from '@ngrx/effects';
import * as RequisitionsActions from './requisitions.actions';
import { RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { requisitionsQuery } from './requisitions.selectors';

@Injectable()
export class SxmobileRequisitionsFacade {
  getRequisitionItems$ = this.store.select(requisitionsQuery.getAllRequisitions);
  getRequisitionDetails$ = this.store.select(requisitionsQuery.getRequisitionDetails);
  isRequisitionsLoadSuccess$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionsSuccess));
  isRequisitionsLoadFailure$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionsFailure));
  isRequisitionByIdLoadSuccess$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionByIdSuccess));
  isRequisitionByIdLoadFailure$ = this.actions$.pipe(ofType(RequisitionsActions.loadRequisitionByIdFailure));
  getActiveTabId$ = this.store.select(requisitionsQuery.getActiveTabId);

  constructor(
    protected store: Store<fromRequisitions.RequisitionsPartialState>,
    protected actions$: Actions
  ) {}

  loadRequisitions(status: RequisitionStatuses, pageSize: number, pageNumber: number, projectId?: string) {
    this.store.dispatch(RequisitionsActions.loadRequisitions({ status, pageNumber, pageSize, projectId }));
  }

  loadRequisitionById(id: string) {
    this.store.dispatch(RequisitionsActions.loadRequisitionById({ id }));
  }

  setSelectedRequisitionId(requisitionId: string) {
    this.store.dispatch(RequisitionsActions.setSelectedRequisitionId({ requisitionId }));
  }

  resetRequisitionDetails() {
    this.store.dispatch(RequisitionsActions.resetRequisitionDetails());
  }

  resetRequisitionSummary(){
    this.store.dispatch(RequisitionsActions.resetRequisitionSummary());

  }


  setActiveTabId(tabId: number) {
    this.store.dispatch(RequisitionsActions.setActiveTabId({ tabId }));
  }
}
