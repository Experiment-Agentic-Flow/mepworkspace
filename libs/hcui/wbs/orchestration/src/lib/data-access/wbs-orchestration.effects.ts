import { Injectable } from '@angular/core';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { cloneDeep } from 'lodash';
import { map, take } from 'rxjs';

@Injectable()
export class WbsOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private wbsFacade: WbsFacade
  ) {}

  updateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadAndSelectEstimateSuccess),
      map((action) => {
        const estimate: HcuiEstimate = cloneDeep(action.estimate);
        if (estimate.workBreakdownTreeList.length === 0) {
          this.updateEstimateWbsTreeList(estimate);
        }

        return EstimateActions.updateEstimate({ updatedEstimate: estimate });
      })
    )
  );

  //after an estimate is successfully loaded and selectedEstimate is set in state: set the workBreakdownTreeList in state
  private updateEstimateWbsTreeList(estimate: HcuiEstimate) {
    const wbsFilter: WbsTreeFilter = {
      industry: estimate.industry,
      region: estimate.region,
      tier: Tier.Base,
    };

    return this.wbsFacade
      .getRegionalWbsReferenceDataByTierAndIndustry(wbsFilter)
      .pipe(take(1))
      .subscribe((wbsReferenceData) => {
        const correspondingRefTrees = wbsReferenceData.map((wbsTree) => {
          return <WorkBreakdownTree>{
            id: wbsTree.treeId,
            name: wbsTree.treeName,
            color: wbsTree.color,
          };
        });
        estimate.workBreakdownTreeList = correspondingRefTrees;
        return estimate;
      });
  }
}
