import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';

@Injectable()
export class SplitWindowDeleteOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  broadcastStartDeleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff),
      map((action) => {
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
          this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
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

  broadcastDeleteLineItemsByAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotations),
      map((action) => {
        const itemIds = action.payload.itemIds;
        const annotationDetails = action.payload.annotationDetails;
        return GraphicalTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: itemIds,
          annotationDetails: annotationDetails,
        });
      })
    )
  );

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(
          ([action, isPrimaryDrawingDetached]) => action.deleteInformation.annotationGroupId && isPrimaryDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(action.deleteInformation.annotationGroupId)
          );
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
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

  deleteLineItemsByAnnotationsFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.estimateTakeoffError),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed()
          );
        })
      ),
    { dispatch: false }
  );

  deleteLineItemsByAnnotationsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
          );
        })
      ),
    { dispatch: false }
  );
}
