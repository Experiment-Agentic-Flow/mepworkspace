import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { filter, map, mergeMap, take, tap, withLatestFrom } from 'rxjs/operators';

import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';

import { EstimateActions as HcuiEstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';
import { SummaryActionTypes } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private wbsFacade: WbsFacade,
    private estimateFacade: EstimatesFacade,
    private featureFlags: FeatureFlagsApi
  ) {}

  navigateFromEstimateSelectedToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.selectEstimateSuccess),
        tap(() => {
          this.router.navigate(['drawings'], { state: { waitForResolver: true } });
        })
      ),
    { dispatch: false }
  );

  navigateToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.createEstimateSuccess),
        tap(() => {
          this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  navigateToProjectEstimates$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProjectsActions.createProjectSuccess),
        tap((action: any) => {
          this.router.navigate([`./${action.payload.id}/estimates`], { state: { waitForResolver: false } });
        })
      ),
    { dispatch: false }
  );

  apiError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CloseoutActionTypes.ApiErrorCloseout, EstimateActions.apiErrorEstimates),
        withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
        filter(([, authed]) => authed === true),
        tap(([errorString]: [any, boolean]) => {
          this.navigateApiError(errorString);
        })
      ),
    { dispatch: false }
  );

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
    )
  );

  updateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimateSuccess),
      map((action) => {
        const estimate: HcuiEstimate = cloneDeep(action.estimate);
        if (estimate.workBreakdownTreeList.length === 0) {
          this.updateEstimateWbsTreeList(estimate);
        }

        return EstimateActions.updateEstimate({ updatedEstimate: estimate });
      })
    )
  );

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimateSuccess, EstimateActions.createEstimateSuccess),
      mergeMap(() => [
        LayersActions.initializeEstimateTree(),
        AnnotationsActions.updateCurrentAdderOrElevationValue(null),
        ItemManagerActions.clearSelectedFavorite(),
      ])
    )
  );

  clearDrawings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.clearSelectedEstimate),
      map(() => {
        return DrawingsActions.clearDrawings();
      })
    )
  );

  deleteAllEstimatesFromJustDeletedProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.deleteProjectSuccess),
      mergeMap((action) => {
        return [
          HcuiEstimateActions.deleteAllEstimatesForProject({ projectId: action.payload }),
          ProjectsActions.deleteProjectFinished(),
        ];
      })
    )
  );

  createEstimateJobSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess),
      withLatestFrom(this.featureFlags.featureDevCreateEstimateIssue$),
      filter(([_, isNewSignalrFlow]) => !isNewSignalrFlow),
      mergeMap(([action, _]) => {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ItemManagerActions.clearSelectedFavorite(),
          ProjectsActions.selectProject(action.createEstimateInformation.estimate.projectId),
        ];
      })
    )
  );

  openEstimateOnCreateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.openEstimateOnCreateSuccess),
      withLatestFrom(this.estimateFacade.selectedEstimate$),
      mergeMap(([_, estimate]) => {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ItemManagerActions.clearSelectedFavorite(),
          ProjectsActions.selectProject(estimate.projectId),
        ];
      })
    )
  );

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }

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
