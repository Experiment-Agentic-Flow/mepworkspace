import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';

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
}
