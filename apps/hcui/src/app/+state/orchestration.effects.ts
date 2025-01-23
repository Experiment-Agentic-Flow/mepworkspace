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
import * as TypicalsActions from '@hcworkspace/hcui/typicals/data-access';
import { EstimateActions, EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimateFacade: EstimatesFacade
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

  selectOrCreateEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateActions.selectEstimateSuccess, EstimateActions.createEstimateSuccess),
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

  createEstimateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HcuiEstimateActions.createEstimateSagaSuccess),
      mergeMap((action) => {
        this.router.navigate(['takeoff-options'], { state: { waitForResolver: false } });
        return [
          LayersActions.initializeEstimateTree(),
          AnnotationsActions.updateCurrentAdderOrElevationValue(null),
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
          ProjectsActions.selectProject(estimate.projectId),
        ];
      })
    )
  );

  deleteTypicalLinkedAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TypicalsActions.deleteTypicalLinkedAnnotation),
      map((action) => {
        return AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypical(action.deletedLineItemIdsWithLinkedAnnotations);
      })
    )
  );

  deleteTypicalLinkedAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalSuccess),
      map(() => {
        return TypicalsActions.editTypicalSuccess({ response: true });
      })
    )
  )

  deleteTypicalLinkedAnnotationError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalError),
      map(() => {
        return TypicalsActions.typicalError();
      })
    )
  )

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
