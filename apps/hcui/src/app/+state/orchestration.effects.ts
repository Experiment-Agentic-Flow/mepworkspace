import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateActions as HcuiEstimateActions } from '@hcworkspace/hcui/estimates/data-access';
import { SummaryActionTypes } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as DrawingsActions from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { EstimateLastOpenedService } from '@hcworkspace/shared/estimating/estimates/feature';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable()
export class OrchestrationEffects {
  readonly isEstimateLandingPageEnabled = this.featureFlagsApi.getFlagStatus('TruEst_DEV_EstimateLandingPage');

  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimateFacade: EstimatesFacade,
    private estimateLastOpenedService: EstimateLastOpenedService,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  navigateFromEstimateSelectedToDrawings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateActions.loadAndSelectEstimateSuccess),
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

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.loadAndSelectEstimateSuccess, EstimateActions.createEstimateSuccess),
      mergeMap(() => [
        LayersActions.initializeEstimateTree(),
        AnnotationsActions.updateCurrentAdderOrElevationValue(null),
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

  openEstimateOnCreateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.openEstimateOnCreateSuccess),
      withLatestFrom(this.estimateFacade.selectedEstimate$),
      mergeMap(([_, estimate]) => {
        if (this.isEstimateLandingPageEnabled()) {
          this.router.navigate(['estimate-landing-page'], { state: { waitForResolver: false } });
        } else {
          this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        }
        // Update the last opened timestamp for newly created estimates
        this.estimateLastOpenedService.updateEstimateLastOpened(estimate.id);
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
          ProjectsActions.selectProject(estimate.projectId),
        ];
      })
    )
  );

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
