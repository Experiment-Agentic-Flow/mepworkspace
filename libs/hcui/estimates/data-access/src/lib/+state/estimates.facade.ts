import { map } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { CopyJobOrchestratorConfig } from '../config/copyjob-orchestrator.config';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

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
  lastDuplicateEstimateId$ = this.store.select(hcuiEstimatesQuery.getLastDuplicateEstimateId);

  constructor(
    @Inject(CopyJobOrchestratorConfig) private copyJobOrchestratorConfig: CopyJobOrchestratorConfig,
    protected store: Store<fromEstimates.EstimatesPartialState>
  ) {
    super(store);
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode }));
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
      url: `${this.copyJobOrchestratorConfig.copyJobSagaHubConfig.url}?userId=${userId}`,
      hubName: this.copyJobOrchestratorConfig.copyJobSagaHubConfig.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectDuplicateEstimateHub(userId: string) {
    const hub = {
      url: `${this.copyJobOrchestratorConfig.copyJobSagaHubConfig.url}?userId=${userId}`,
      hubName: this.copyJobOrchestratorConfig.copyJobSagaHubConfig.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  loadCustomerEstimates(allUserProjects: string[]) {
    this.store.dispatch(HcuiEstimateActions.loadCustomerEstimates({ allUserProjects: allUserProjects }));
  }
}
