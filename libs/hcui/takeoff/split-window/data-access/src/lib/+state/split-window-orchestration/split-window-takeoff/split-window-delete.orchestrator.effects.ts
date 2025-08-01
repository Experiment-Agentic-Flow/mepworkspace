import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { SplitWindowBroadcastActions } from '../../split-window-drawing-broadcast.actions';
import { SplitWindowDrawingFacade } from '../../split-window-drawing.facade';
import { AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { TakeoffOrchestratorEvents } from '@hcworkspace/hcui/takeoff/orchestrator/api';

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
      ofType(SplitWindowBroadcastActions.broadcastStartDeleteTakeoff),
      map((action) => {
        const deleteItem = {
          estimateLineItemIdList: action.payload.estimateLineItemIdList,
          annotationGroupIdList: action.payload.annotationGroupIdList,
          estimateId: action.payload.estimateId,
        };
        return TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItems: deleteItem });
      })
    )
  );

  broadcastDeleteTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed),
        map((action) => {
          this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
          return SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas({
            groupId: action.payload.annotationGroupIdList[0],
          });
        })
      ),
    { dispatch: false }
  );

  deleteTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(
          ([action, isWindowDrawingDetached]) =>
            action.deleteInformation.annotationGroupIdList &&
            action.deleteInformation.annotationGroupIdList.length > 0 &&
            isWindowDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastDeleteTakeoffSuccess({
              annotationGroupIdList: action.deleteInformation.annotationGroupIdList,
            })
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
            SplitWindowBroadcastActions.broadcastDeleteTakeoffFailed({
              annotationGroupIdList: action.deleteErrorInformation.annotationGroupIdList,
            })
          );
        })
      ),
    { dispatch: false }
  );

  deleteAnnotationGroupsByItemIdsFromTypicalSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess),
        map((action) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastDeleteAnnotationGroupsByItemIdsFromTypicalSuccess(
              action.deletedLineItemIdsWithLinkedAnnotations
            )
          );
        })
      ),
    { dispatch: false }
  );

  editTypicalTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.editTypicalSuccess),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(
          ([action, isWindowDrawingDetached]) =>
            action.deletedAnnotationGroupIds &&
            action.deletedAnnotationGroupIds.length > 0 &&
            isWindowDrawingDetached
        ),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitWindowBroadcastActions.broadcastEditTypicalSuccess({
              annotationGroupIdList: action.deletedAnnotationGroupIds,
            })
          );
        })
      ),
    { dispatch: false }
  );
}
