import { Inject, Injectable } from '@angular/core';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/estimates/tokens';
import { Store } from '@ngrx/store';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
};

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);
  createEstimateInformation$ = this.store.select(hcuiEstimatesQuery.getCreateEstimateInformation);
  isOnManageEstimate$ = this.store.select(hcuiEstimatesQuery.getIsOnManageEstimate);

  constructor(
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE) private copyJobSagaHub,
    protected store: Store<fromEstimates.EstimatesPartialState>
  ) {
    super(store);
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode }));
  }

  // createEstimateJob(
  //   estimate: Estimate,
  //   isNewProject: boolean,
  //   userId?: string,
  //   projectInfo?: { projectId?: string; projectName: string; trimbleConnectLicenseId: string },
  //   templateEstimateId?: string,
  //   customerForestId?: string
  // ) {
  //   this.store.dispatch(
  //     HcuiEstimateActions.createEstimateJob({
  //       estimate: estimate,
  //       isNewProject: isNewProject,
  //       projectInfo: projectInfo,
  //       userId: userId,
  //       templateEstimateId: templateEstimateId,
  //       customerForestId: customerForestId
  //     })
  //   );
  // }

  startCreateEstimateJob(
    estimate: Estimate,
    isNewProject: boolean,
    userId?: string,
    projectInfo?: { projectId?: string; projectName: string; trimbleConnectLicenseId: string },
    templateEstimateId?: string,
    customerForestId?: string
  ) {
    this.store.dispatch(
      HcuiEstimateActions.startCreateEstimateJob({
        estimate: estimate,
        isNewProject: isNewProject,
        projectInfo: projectInfo,
        userId: userId,
        templateEstimateId: templateEstimateId,
        customerForestId: customerForestId,
        isSpinnerVisible: true,
      })
    );
  }

  // createEstimateHubConnection(userId: string) {
  //   const hub = {
  //     url: `${this.copyJobSagaHub.url}?userId=${userId}`,
  //     hubName: this.copyJobSagaHub.hubName,
  //     automaticReconnect: true,
  //   };
  //   this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  // }

  // disconnectCreateEstimateHub(userId: string) {
  //   const hub = {
  //     url: `${this.copyJobSagaHub.url}?userId=${userId}`,
  //     hubName: this.copyJobSagaHub.hubName,
  //   };
  //   this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  // }

  setIsOnManageEstimate(isOnManageEstimate: boolean) {
    this.store.dispatch(HcuiEstimateActions.setIsOnManageEstimate({ isOnManageEstimate }));
  }
}
