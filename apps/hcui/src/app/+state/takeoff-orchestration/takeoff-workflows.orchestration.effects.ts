import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class TakeoffWorkflowsOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private annotationsFacade: AnnotationsFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  updateLineItemsAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess),
      map((action) => {
        return GraphicalTakeoffActions.updateLineItemsAnnotationGroups({
          updateLineItemsBatch: action.annotationDetails.map((detail) => ({
            annotationDetails: {
              annotationGroup: detail.annotationGroup,
              countedCount: detail.countedCount,
              countedLength: detail.countedLength,
            },
          })),
        });
      })
    )
  );

  deleteLineItemsByAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess),
        tap((action) => {
          this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(action.fittingId);
        })
      ),
    { dispatch: false }
  );

  takeoffCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffCreated),
      mergeMap((action) => {
        return [
          EstimateTakeoffActions.saveLineItemsSuccess({
            lineItems: action.takeoffInformation.estimateLineItems,
          }),
          AnnotationCommands.syncSavedAnnotationGroups(action.takeoffInformation.annotationGroups),
        ];
      })
    )
  );

  syncSavedAnnotationGroups$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.syncSavedAnnotationGroups),
      withLatestFrom(this.estimateTakeoffFacade.isLineItemCreated$),
      filter(([_, isLineItemCreated]) => isLineItemCreated),
      map(() => {
        return GraphicalTakeoffActions.saveTakeoffCompleted();
      })
    )
  );

  takeoffError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.takeoffError),
      mergeMap((action) => {
        if (action.takeoffErrorInformation?.descriptionNotUniqueError) {
          return [
            EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }),
            GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
          ];
        }

        return [
          EstimateTakeoffActions.saveTakeoffError(),
          GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }),
        ];
      })
    )
  );

  unlinkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess),
      map((action) => {
        return AnnotationsActions.unlinkAnnotationSuccess({
          unlinkTakeoffIds: [{ takeoffId: action.unlinkInformation.estimateLineItemId }],
        });
      })
    )
  );

  unlinkLineItemAnnotationCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.unlinkAnnotationSuccess),
      map(() => {
        return TakeoffOrchestratorActions.unlinkLineItemAnnotationCompleted();
      })
    )
  );

  linkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
      map((action) => {
        return AnnotationsActions.linkAnnotationSuccess(
          action.linkInformation.estimateLineItemId,
          action.linkInformation.annotationGroupId,
          action.linkInformation.itemDescription
        );
      })
    )
  );

  linkLineItemAnnotationCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.linkAnnotationSuccess),
      map(() => {
        return TakeoffOrchestratorActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
      map((action) => {
        if (action.deleteInformation.annotationGroupIdList != null) {
          return AnnotationsActions.deleteTakeoffSuccess(action.deleteInformation.annotationGroupIdList);
        }
        return TakeoffOrchestratorActions.deleteTakeoffCompleted();
      })
    )
  );

  deleteTakeoffCompleted$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.deleteTakeoffSuccess),
      map(() => {
        return TakeoffOrchestratorActions.deleteTakeoffCompleted();
      })
    )
  );
}
