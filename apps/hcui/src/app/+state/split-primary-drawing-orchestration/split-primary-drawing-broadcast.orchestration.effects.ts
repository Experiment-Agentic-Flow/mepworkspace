import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

@Injectable()
export class SplitPrimaryDrawingBroadcastOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private licenseFacade: LicenseFacade,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

  showDrawingSnackbarInPrimaryDrawingWindow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.showLinkLineItemSnackbar),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastShowSnackbarToLinkAnnotation({
              selectedLineItemId: action.selectedLineItemId,
              itemDescription: action.itemDescription,
              takeoffTool: action.takeoffTool,
            })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastLinkLineItemAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation),
      map((action) => {
        return TakeoffOrchestratorActions.linkLineItemAnnotation({
          linkItem: action.payload.linkItem,
        });
      })
    )
  );

  linkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.linkAnnotationSuccess),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          const bcAction = AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
            action.estimateLineItemId,
            action.annotationGroupId,
            action.itemDescription
          );
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  broadcastLinkAnnotationSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
      map(() => {
        return SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted();
      })
    )
  );

  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  unlinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.unlinkAnnotationSuccess),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess(action.unlinkTakeoffIds)
          );
        })
      ),
    { dispatch: false }
  );

  unlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkAnnotationFailed),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale),
      withLatestFrom(
        this.licenseFacade.featureSplitPrimaryDrawing$,
        this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
      ),
      filter(
        ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
          isPrimaryDrawingDetachable && isPrimaryDrawingDetached
      ),
      map(([action, _]) => {
        return TakeoffOrchestratorActions.updateScale({
          drawingId: action.payload.drawingId,
          scaleMultiplierRatio: action.payload.scaleMultiplier,
        });
      })
    )
  );

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: action.details.itemId,
              measureType: action.details.measureType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  measureTypeChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TakeoffActions.MeasureTakeoffAction.measureTypeSelected,
          TakeoffActions.CoreTakeoffAction.measureTypeChanged
        ),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
              measureType: action.measureType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastStartDeleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff),
      withLatestFrom(
        this.licenseFacade.featureSplitPrimaryDrawing$,
        this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
      ),
      filter(
        ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
          isPrimaryDrawingDetachable && isPrimaryDrawingDetached
      ),
      map(([action, _]) => {
        const deleteItem = {
          estimateLineItemId: action.payload.estimateLineItemId,
          annotationGroupId: action.payload.annotationGroupId,
          estimateId: action.payload.estimateId,
        };
        return TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem: deleteItem });
      })
    )
  );

  deleteAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastDeleteAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  deleteAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastDeleteAnnotationSuccess());
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationActions.deleteTakeoffSuccess),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(action.deletedAnnotationGroupId)
          );
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
        withLatestFrom(
          this.licenseFacade.featureSplitPrimaryDrawing$,
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
        ),
        filter(
          ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
            isPrimaryDrawingDetachable && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
              annotationGroupId: action.deleteErrorInformation.annotationGroupId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastDeleteTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed),
        map((action) => {
          return SharedGraphicalActions.restoreAnnotationGroupInCanvas({
            groupId: action.payload.annotationGroupId,
          });
        })
      ),
    { dispatch: false }
  );
}
