import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

@Injectable()
export class SplitWindowLinkUnlinkOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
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

  showDrawingSnackbarInPrimaryDrawingWindow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.showLinkLineItemSnackbar),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastShowSnackbarToLinkAnnotation({
              selectedLineItemId: action.selectedLineItemId,
              itemDescription: action.itemDescription,
              lineItemType: action.lineItemType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  linkAnnotationSuccess$ = createEffect(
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
        })
      ),
    { dispatch: false }
  );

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
}
