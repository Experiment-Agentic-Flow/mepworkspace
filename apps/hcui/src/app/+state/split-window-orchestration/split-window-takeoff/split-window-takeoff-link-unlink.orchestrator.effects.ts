import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, mergeMap, withLatestFrom } from 'rxjs/operators';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

@Injectable()
export class SplitWindowTakeoffLinkUnlinkOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

  //the link annotation action from main application will be intercepted here and broadcasted to the split primary drawing if we are in split mode
  //this is because the split primary drawing is detached from the main application
  //in the split primary drawing the link shaker will be shown and the user will be able to link the annotation to the line item
  linkAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.linkAnnotation),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastLinkAnnotation({
              selectedLineItemId: action.selectedLineItemId,
              itemDescription: action.itemDescription,
              lineItemType: action.lineItemType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  //the broadcasted action from the split primary drawing will be intercepted here and mapped with linkLineItemAnnotation from TakeoffOrchestratorActions
  //which will start the sage for link annotation in the main application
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

  //the link annotation success action from main application will be intercepted here and broadcast an annotation action to the split primary drawing if we are in split mode
  //this is because the split primary drawing is detached from the main application
  //and we need to update the annotations' state in the split primary drawing
  linkLineItemAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          const bcAction = AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
            action.linkInformation.estimateLineItemId,
            action.linkInformation.annotationGroupId,
            action.linkInformation.itemDescription
          );
          this.broadcastService.publish(bcAction);
          // return [EstimateTakeoffActions.enabledTakeoff()];
        })
      ),
    { dispatch: false }
  );

  linkLineItemAnnotationSuccess1$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
      withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
      map(() => {
        return EstimateTakeoffActions.enabledTakeoff();
      })
    )
  );

  //the link annotation failed action from main application will be intercepted here and broadcast an action to the split primary drawing if we are in split mode
  //this is because the split primary drawing is detached from the main application
  //and we need to show the error message in the split primary drawing
  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  //the unlink annotation action from main application will be intercepted here and broadcast an action to the split primary drawing application if we are in split mode
  //this is because the split primary drawing is detached from the main application
  //and we need to unlink the annotation in the split primary drawing (update annotations state in the split primary drawing application)
  unlinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess([
              { takeoffId: action.unlinkInformation.estimateLineItemId },
            ])
          );
        })
      ),
    { dispatch: false }
  );

  unlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkAnnotationFailed),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  broadcastCancelLinkAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation),
      map(() => {
        return EstimateTakeoffActions.enabledTakeoff();
      })
    )
  );
}
