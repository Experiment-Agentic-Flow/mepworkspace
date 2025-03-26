import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { toSignal } from '@angular/core/rxjs-interop';
import { EstimateToCreate } from '@hcworkspace/hcui/estimates/model';
import { Actions, ofType } from '@ngrx/effects';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
};

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  wbsTreeList = toSignal(this.wbsTreeList$);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);
  createEstimateInformation$ = this.store.select(hcuiEstimatesQuery.getCreateEstimateInformation);
  isOnManageEstimate$ = this.store.select(hcuiEstimatesQuery.getIsOnManageEstimate);
  isOnManageEstimate = this.store.selectSignal(hcuiEstimatesQuery.getIsOnManageEstimate);
  estimateToCreate$ = this.store.select(hcuiEstimatesQuery.getEstimateToCreate);
  isOnCopyEstimateTakeoff = this.store.selectSignal(hcuiEstimatesQuery.getIsOnCopyEstimateTakeoff);
  isInvalidMcaaToken = this.store.selectSignal(hcuiEstimatesQuery.getIsInvalidMcaaToken);
  copyEstimateTakeoffStatus$ = this.actions$.pipe(
    ofType(
      HcuiEstimateActions.copyEstimateWithTakeoffSuccess,
      HcuiEstimateActions.copyEstimateWithTakeoffFailed,
      HcuiEstimateActions.setIsInvalidMcaaToken
    )
  );

  constructor(
    protected store: Store<fromEstimates.EstimatesPartialState>,
    private actions$: Actions
  ) {
    super(store);
  }

  setIsOnManageEstimate(isOnManageEstimate: boolean) {
    this.store.dispatch(HcuiEstimateActions.setIsOnManageEstimate({ isOnManageEstimate }));
  }

  setIsOnCopyEstimateTakeoff(isOnCopyEstimateTakeoff: boolean) {
    this.store.dispatch(HcuiEstimateActions.setIsOnCopyEstimateTakeoff({ isOnCopyEstimateTakeoff }));
  }

  setIsInvalidMcaaToken(invalid: boolean) {
    this.store.dispatch(HcuiEstimateActions.setIsInvalidMcaaToken({ invalid }));
  }

  startCreateEstimate(estimateToCreate: EstimateToCreate) {
    this.store.dispatch(HcuiEstimateActions.startCreateEstimate({ estimateToCreate }));
  }

  setEstimateToCreateForCopy(estimateToCreate: EstimateToCreate) {
    this.store.dispatch(HcuiEstimateActions.setEstimateToCreateForCopy({ estimateToCreate }));
  }
}
