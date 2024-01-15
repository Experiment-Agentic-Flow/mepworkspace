import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable()
export class SplitPrimaryDrawingBroadcastOrchestrationEffects {
  constructor(
    private actions$: Actions,

    private licenseFacade: LicenseFacade,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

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

  broadcastDeleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess),
      map(() => {
        return SplitPrimaryDrawingActions.deleteTakeoffCompleted();
      })
    )
  );

  broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
      withLatestFrom(
        this.licenseFacade.featureSplitPrimaryDrawing$,
        this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$
      ),
      filter(
        ([_, isPrimaryDrawingDetachable, isPrimaryDrawingDetached]) =>
          isPrimaryDrawingDetachable && isPrimaryDrawingDetached
      ),
      map(([action, _]) => {
        
        return AnnotationAction.setCurrentAnnotationGroup( action.payload.currentAnnotation );
      })
    )
  );
}
