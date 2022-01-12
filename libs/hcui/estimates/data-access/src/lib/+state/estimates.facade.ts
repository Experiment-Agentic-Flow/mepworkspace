import { Injectable } from '@angular/core';
import { HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Store } from '@ngrx/store';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  hasEstimatesWithoutAProject$ = this.store.select(hcuiEstimatesQuery.getHasEstimatesWithoutAProject);
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);

  constructor(protected store: Store<fromEstimates.EstimatesPartialState>) {
    super(store);
  }

  deleteAllEstimatesForProject(projectId: string) {
    this.store.dispatch(HcuiEstimateActions.deleteAllEstimatesForProject({ projectId }));
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode }));
  }
}
