import { Injectable } from '@angular/core';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);
  hasEstimatesWithoutAProject$ = this.store.select(hcuiEstimatesQuery.getHasEstimatesWithoutAProject);
  duplicateEstimateInformation$ = this.store.select(hcuiEstimatesQuery.getDuplicateEstimateInformation);

  constructor(protected store: Store<fromEstimates.EstimatesPartialState>) {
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

  duplicateEstimate(estimateId: string) {
    this.store.dispatch(HcuiEstimateActions.duplicateEstimate({ estimateId: estimateId }));
  }
}
