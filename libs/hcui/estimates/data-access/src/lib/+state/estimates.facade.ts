import { Inject, Injectable } from '@angular/core';
import { HcuiEstimateViewModel, ManageEstimatePageFrom, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { COPYJOB_SAGA_HUB_HOST_URI_BASE  } from '@hcworkspace/shared/estimating/estimates/tokens';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub
};

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);
  hasEstimatesWithoutAProject$ = this.store.select(hcuiEstimatesQuery.getHasEstimatesWithoutAProject);
  duplicateEstimateInformation$ = this.store.select(hcuiEstimatesQuery.getDuplicateEstimateInformation);
  managedEstimate$ = this.store.select(hcuiEstimatesQuery.getManagedEstimate);
  managedEstimatePageFrom$ = this.store.select(hcuiEstimatesQuery.getManagedEstimatePageFrom);

  constructor(
    @Inject(COPYJOB_SAGA_HUB_HOST_URI_BASE ) private copyJobSagaHub,
    protected store: Store<fromEstimates.EstimatesPartialState>
  ) {
    super(store);
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode, managedEstimatePageFrom: ManageEstimatePageFrom ) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode, managedEstimatePageFrom }));
  }

  createEstimateWithWbs(estimate: HcuiEstimateViewModel) {
    this.store.dispatch(HcuiEstimateActions.createEstimateWithWbs({ estimate }));
  }

  loadByProjectId(projectId: string) {
    this.store.dispatch(HcuiEstimateActions.loadEstimatesByProjectId({ projectId: projectId }));
  }

  checkEstimatesWithoutProject() {
    this.store.dispatch(HcuiEstimateActions.checkEstimatesWithoutProject());
  }

  duplicateEstimate(
    estimateIdToCopyFrom: string,
    estimate: Estimate,
    isNewProject: boolean,
    userId?: string,
    projectInfo?: { projectId?: string; projectName: string; trimbleConnectLicenseId: string }
  ) {
    this.store.dispatch(
      HcuiEstimateActions.duplicateEstimate({
        estimateIdToCopyFrom: estimateIdToCopyFrom,
        estimate: estimate,
        isNewProject: isNewProject,
        projectInfo: projectInfo,
        userId: userId
      })
    );
  }

  duplicateEstimateHubConnection(userId: string) {
    const hub = {
      url: `${this.copyJobSagaHub.url}?userId=${userId}`,
      hubName: this.copyJobSagaHub.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectDuplicateEstimateHub(userId: string) {
    const hub = {
      url: `${this.copyJobSagaHub.url}?userId=${userId}`,
      hubName: this.copyJobSagaHub.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  loadCustomerEstimates(userProjects) {
    this.store.dispatch(HcuiEstimateActions.loadCustomerEstimates({ userProjects }));
  }

  manageEstimate(id: string) {
    this.store.dispatch(HcuiEstimateActions.manageEstimate({ id }));
  }

  clearManagedEstimate() {
    this.store.dispatch(HcuiEstimateActions.clearManagedEstimate());
  }

  editEstimateFromAllEstimatesPage(estimate: HcuiEstimateViewModel) {
    this.store.dispatch(HcuiEstimateActions.editEstimateFromAllEstimatesPage({ estimate }));
  }

  getEstimateData(id: string) {
    this.store.dispatch(HcuiEstimateActions.getEstimateData({ id }));
  }
}
