import { Injectable } from '@angular/core';
import * as AnnotationCommands from '@hcworkspace/shared/estimating/annotations/api';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as SplitWindowDrawingBroadcastActions from '../split-window-drawing-broadcast.actions';
import * as SplitWindowDrawingActions from '../split-window-drawing.actions';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import * as SharedGraphicalTakeoffCommands from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Injectable()
export class SplitWindowDeleteOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  broadcastStartDeleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastStartDeleteTakeoff),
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
        ofType(SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed),
        map((action) => {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
          return SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({
            groupId: action.payload.annotationGroupId,
          });
        })
      ),
    { dispatch: false }
  );

  broadcastDeleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationCommands.broadcastDeleteTakeoffSuccess),
      map(() => {
        return SplitWindowDrawingActions.deleteTakeoffCompleted();
      })
    )
  );

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(
          ([action, isWindowDrawingDetached]) => action.deleteInformation.annotationGroupId && isWindowDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            AnnotationCommands.broadcastDeleteTakeoffSuccess(action.deleteInformation.annotationGroupId)
          );
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
              annotationGroupId: action.deleteErrorInformation.annotationGroupId,
            })
          );
        })
      ),
    { dispatch: false }
  );
}
