import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import cloneDeep from 'lodash/cloneDeep';
import { filter, map, mergeMap, take, tap, withLatestFrom } from 'rxjs/operators';

import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';

import { EstimateActions as HcuiEstimateActions, HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { HcuiEstimate, PendingEstimateMode } from '@hcworkspace/hcui/estimates/model';
import { HcuiProjectsActions } from '@hcworkspace/hcui/projects/data-access';
import {
  SummaryActionTypes,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { Tier, WbsTreeFilter, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import * as ItemManagerActions from '@hcworkspace/hcui/item-manager/data-access';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    private estimatesFacade: HcuiEstimatesFacade  ) { }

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
        return new DrawingsActions.ClearDrawings();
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

  createProjectFromEstimateCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.manageEstimateWithNewProject),
      map((action) => {
        return HcuiProjectsActions.createProjectFromEstimateCreation(action.pendingEstimate.name);
      })
    )
  );

  failedCreateProjectFromEstimateCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActions.createProjectError),
      map(() => {
        return HcuiEstimateActions.failedProjectCreationFromManageEstimate();
      })
    )
  );

  createEstimateWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiProjectsActions.createProjectFromEstimateCreationSuccess),
      withLatestFrom(this.estimatesFacade.pendingEstimate$, this.estimatesFacade.pendingEstimateMode$),
      filter(([,, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Create),
      mergeMap(([action, pendingEstimate]) => {
        const newPendingEstimate = { ...pendingEstimate };
        newPendingEstimate.projectId = action.payload.id;
        pendingEstimate = newPendingEstimate;
        return [
          ProjectsActions.selectProject(action.payload.id),
          EstimateActions.createEstimate({ estimate: pendingEstimate })
        ];
      })
    )
  );

  editEstimateWhenNewProjectWasCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiProjectsActions.createProjectFromEstimateCreationSuccess),
      withLatestFrom(
        this.estimatesFacade.pendingEstimate$,
        this.estimatesFacade.pendingEstimateMode$,
      ),
      filter(([,, pendingEstimateMode]) => pendingEstimateMode === PendingEstimateMode.Edit),
      map(([action, pendingEstimate]) => {
        pendingEstimate = { ...pendingEstimate, projectId: action.payload.id };

        return EstimateActions.editEstimate({
          estimate: pendingEstimate,
        });
      })
    )
  );

  createEstimateJobSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateJobSuccess),
      mergeMap((action) => {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ItemManagerActions.clearSelectedFavorite(),
          ProjectsActions.selectProject(action.createEstimateInformation.estimate.projectId)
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
