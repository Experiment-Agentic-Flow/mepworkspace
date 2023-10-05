import { map } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';
import { CopyJobOrchestratorConfig } from '../config/cpoyjob-orchestrator.config';
import { createSignalRHub, findHub, stopSignalRHub } from 'ngrx-signalr-core';

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub
};

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  hasEstimatesWithoutAProject$ = this.store.select(hcuiEstimatesQuery.getHasEstimatesWithoutAProject).pipe(
    map((hasEstimatesWithoutProject) => {
      hasEstimatesWithoutProject = hasEstimatesWithoutProject.filter(
        (e: HcuiEstimate) => e.version != null && e.version != 1
      );

      return hasEstimatesWithoutProject.some((estimate) => !(estimate as HcuiEstimate).projectId);
    })
  );
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);
  duplicateEstimateInformation$ = this.store.select(hcuiEstimatesQuery.getDuplicateEstimateInformation);

  constructor(
    @Inject(CopyJobOrchestratorConfig) private copyJobOrchestratorConfig: CopyJobOrchestratorConfig,
    protected store: Store<fromEstimates.EstimatesPartialState>) {
    super(store);
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode }));
  }

  duplicateEstimate(estimateId: string) {
    this.store.dispatch(HcuiEstimateActions.duplicateEstimate({ estimateId: estimateId }));
  }

  duplicateEstimateHubConnection(userId: string) {
    const hub = {
      url: `${this.copyJobOrchestratorConfig.coyJobSagaHubConfig.url}?userId=${userId}`,
      hubName: this.copyJobOrchestratorConfig.coyJobSagaHubConfig.hubName,
      automaticReconnect: true
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectDuplicateEstimateHub(userId: string) {
    const hub = {
      url: `${this.copyJobOrchestratorConfig.coyJobSagaHubConfig.url}?userId=${userId}`,
      hubName: this.copyJobOrchestratorConfig.coyJobSagaHubConfig.hubName,
    };
    const signalRHub = ngrxSignalr.findHub(hub);
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }
}
