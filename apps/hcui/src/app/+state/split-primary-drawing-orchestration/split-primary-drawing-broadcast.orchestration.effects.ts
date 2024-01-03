import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitPrimaryDrawingBroadcastOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private licenseFacade: LicenseFacade
  ) {}

  showDrawingSnackbarInPrimaryDrawingWindow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.showDrawingSnackbarInPrimaryDrawingWindow),
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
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
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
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
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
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
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateScale$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale),
      withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
      filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
      map(([action, _]) => {
        return GraphicalTakeoffActions.updateScale({
          drawingId: action.payload.drawingId,
          scaleMultiplierRatio: action.payload.scaleMultiplier,
        });
      })
    )
  );

  setTakeoffToolInSplitWindow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GraphicalTakeoffActions.setTakeoffToolInSplitWindow),
        withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
        filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
        tap(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetTakeoffTool({
              takeoffTool: action.takeoffTool,
              estimateLineItemId: action.estimateLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastStartDeleteTakeoff$ = createEffect(() =>
  this.actions$.pipe(
    ofType(SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff),
    withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
    filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
    map(([action, _]) => {
       const deleteItem = {
        estimateLineItemId: action.payload.estimateLineItemId,
        annotationGroupId: action.payload.annotationGroupId,
        estimateId: action.payload.estimateId,
      }
      return TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem: deleteItem });
    })
  )
);

deleteAnnotationFailed$ = createEffect(
  () =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
      withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
      filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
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
      withLatestFrom(this.licenseFacade.featureSplitPrimaryDrawing$),
      filter(([_, isPrimaryDrawingDetachable]) => isPrimaryDrawingDetachable),
      map(() => {
        this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastDeleteAnnotationSuccess());
      })
    ),
  { dispatch: false }
);

}
