import { Injectable } from '@angular/core';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';

@Injectable()
export class SplitWindowTakeoffLinkUnlinkOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  //the link annotation action from main application will be intercepted here and broadcasted to the split window drawing if we are in split mode
  //this is because the split window drawing is detached from the main application
  //in the split window drawing the link shaker will be shown and the user will be able to link the annotation to the line item
  linkAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.linkAnnotation),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastLinkAnnotation({
              selectedLineItemId: action.selectedLineItemId,
              itemDescription: action.itemDescription,
              lineItemType: action.lineItemType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  //the broadcasted action from the split window drawing will be intercepted here and mapped with linkLineItemAnnotation from TakeoffOrchestratorActions
  //which will start the sage for link annotation in the main application
  broadcastLinkLineItemAnnotation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowBroadcastActions.broadcastLinkLineItemAnnotation),
      map((action) => {
        return TakeoffOrchestratorActions.linkLineItemAnnotation({
          linkItem: action.payload.linkItem,
        });
      })
    )
  );

  // sync created annotation groups to split window drawing when syncSavedAnnotationGroups is dispatched in main application
  syncSavedAnnotationGroups$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorAction.syncSavedAnnotationGroups),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          const bcAction = SplitWindowBroadcastActions.broadcastSyncSavedAnnotationGroups({
            annotationGroups: action.annotationGroups,
          });
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  syncLinkedAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorAction.syncLinkedAnnotationGroup),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          const bcAction = SplitWindowBroadcastActions.broadcastSyncLinkedAnnotationGroup({
            estimateLineItemId: action.estimateLineItemId,
            measurementId: action.measurementId,
            itemDescription: action.itemDescription,
          });
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  //the link annotation success action from main application will be intercepted here
  //and broadcast an action to split window drawing if we are in split mode
  //the broadcast action will be mapped with a command action from annotations
  //this is because the split window drawing is detached from the main application
  //and we need to update/sync the annotations' state in the split window drawing
  linkLineItemAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          const bcAction = SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationSuccess({
            estimateLineItemId: action.linkInformation.estimateLineItemId,
            measurementId: action.linkInformation.measurementId,
            itemDescription: action.linkInformation.itemDescription,
          });
          this.broadcastService.publish(bcAction);
        })
      ),
    { dispatch: false }
  );

  //the link annotation failed action from main application will be intercepted here and broadcast an action to the split window drawing if we are in split mode
  //this is because the split window drawing is detached from the main application
  //and we need to show the error message in the split window drawing
  linkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastLinkLineItemAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  //the unlink annotation action from main application will be intercepted here
  //and broadcast an action to the split window drawing application if we are in split mode
  //this is because the split window drawing is detached from the main application
  //and we need to unlink the annotation in the split window drawing (update annotations
  //state in the split window drawing application by using an annotation command)
  unlinkAnnotationSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastUnlinkLineItemAnnotationSuccess({
              estimateLineItemId: action.unlinkInformation.estimateLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  unlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.unlinkAnnotationFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitWindowBroadcastActions.broadcastUnlinkAnnotationFailed());
        })
      ),
    { dispatch: false }
  );

  enableTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TakeoffOrchestratorActions.linkLineItemAnnotationSuccess,
        SplitWindowBroadcastActions.broadcastCancelLinkAnnotation
      ),
      withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
      filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
      map(() => {
        return EstimateTakeoffActions.toggleTakeoff({ toggleTakeoff: false });
      })
    )
  );
}
