import { withLatestFrom, map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { HcuiEstimate, HcuiEstimateViewModel, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Store } from '@ngrx/store';
import { StateService } from '../application-services/state.service';
import * as HcuiEstimateActions from './estimates.actions';
import * as fromEstimates from './estimates.reducer';
import { hcuiEstimatesQuery } from './estimates.selectors';

@Injectable()
export class HcuiEstimatesFacade extends EstimatesFacade {
  hasEstimatesWithoutAProject$ = this.store.select(hcuiEstimatesQuery.getHasEstimatesWithoutAProject).pipe(
    withLatestFrom(this.stateService.isShowV1Estimates$), map(([hasEstimatesWithoutProject, isShowV1Estimates]) => {
      if (!isShowV1Estimates) {
        hasEstimatesWithoutProject = hasEstimatesWithoutProject.filter((e: HcuiEstimate) => e.version != null && e.version != 1);
      };
      return hasEstimatesWithoutProject.some((estimate) => !(estimate as HcuiEstimate).projectId);
    }));
  estimatesForProjectStatus$ = this.store.select(hcuiEstimatesQuery.getEstimatesForProjectStatus);
  wbsTreeList$ = this.store.select(hcuiEstimatesQuery.getWbsTreeList);
  pendingEstimate$ = this.store.select(hcuiEstimatesQuery.getPendingEstimate);
  pendingEstimateMode$ = this.store.select(hcuiEstimatesQuery.getPendingEstimateMode);

  constructor(protected store: Store<fromEstimates.EstimatesPartialState>, private stateService: StateService) {
    super(store);
  }

  manageEstimateWithNewProject(pendingEstimate: HcuiEstimateViewModel, pendingEstimateMode: PendingEstimateMode) {
    this.store.dispatch(HcuiEstimateActions.manageEstimateWithNewProject({ pendingEstimate, pendingEstimateMode }));
  }
}
