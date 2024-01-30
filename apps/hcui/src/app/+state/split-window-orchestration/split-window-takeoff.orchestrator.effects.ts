import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Injectable } from '@angular/core';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';

@Injectable()
export class SplitWindowTakeOffOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
      map((action) => {
        return AnnotationAction.setCurrentAnnotationGroup(action.payload.currentAnnotation);
      })
    )
  );

  broadcastCancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.cancelTakeoff();
      })
    )
  );

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$,
          this.coreTakeoffFacade.takeoffStarted$
        ),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _, takeoffStarted]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: action.details.itemId,
              measureType: action.details.measureType,
              takeoffIdValue: takeoffStarted.id,
            })
          );
        })
      ),
    { dispatch: false }
  );

  cancelTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.panelCancelled, TakeoffActions.panelClosed),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitTakeoff());
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup),
      map((action) => {
        const itemIds = action.payload.itemIds;
        const annotationDetails = action.payload.annotationDetails;
        return GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: itemIds,
          annotationDetails: annotationDetails,
        });
      })
    )
  );

  selectAnnotationByEstimateLineItemId$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.selectAnnotationByEstimateLineItemId),
        map((action) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({
              selectedLineItemId: action.selectedLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  updateLineItemByChangingAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess,
          GraphicalTakeoffActions.updateAnnotationGroupSuccess
        ),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess()
          );
        })
      ),
    { dispatch: false }
  );

  updateLineItemByChangingAnnotationGroupFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.estimateTakeoffError, GraphicalTakeoffActions.updateAnnotationGroupFailure),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure()
          );
        })
      ),
    { dispatch: false }
  );
}
