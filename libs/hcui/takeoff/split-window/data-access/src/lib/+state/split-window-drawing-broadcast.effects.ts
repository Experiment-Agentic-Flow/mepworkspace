import { Injectable } from '@angular/core';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, tap } from 'rxjs/operators';
import * as SplitWindowDrawingBroadcastActions from './split-window-drawing-broadcast.actions';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';

@Injectable()
export class SplitWindowDrawingBroadcastEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  combineWindowDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.combineWindowDrawing),
        map(() => this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCombineWindowDrawing()))
      ),
    { dispatch: false }
  );

  linkLineItemAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.linkLineItemAnnotation),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotation({
              linkItem: action.payload.linkItem,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastLinkLineItemAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('takeoffSplitWindowDataAccess.linkAnnotation.failedLink')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUnlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('takeoffSplitWindowDataAccess.unlinkAnnotation.failedUnlink')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastStartDeleteTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.startDeleteTakeoff),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastStartDeleteTakeoff({
              estimateLineItemIdList: action.payload.estimateLineItemIdList,
              annotationGroupIdList: action.payload.annotationGroupIdList,
              estimateId: action.payload.estimateId,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastCommitTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.commitTakeoff),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(action.payload.annotationGroups)
          )
        )
      ),
    { dispatch: false }
  );

  broadcastCancelTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.cancelTakeoff),
        map(() =>
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing())
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemsByChangingAnnotationGroups$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.updateLineItemsByChangingAnnotationGroups),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups({
              batchToSend: action.payload.batchToSend,
              actionType: action.payload.actionType,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateTakeoffWithSaga$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.updateTakeoffWithSaga),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffWithSaga({
              updateTakeoffInformation: action.updateTakeoffInformation,
              actionType: action.actionType,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateAnnotationGroupsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupsSuccess),
      map((action) => {
        this.toastService.success(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
          )
        );
        return AnnotationCommands.syncSavedAnnotationGroups(action.payload.annotationGroups);
      })
    )
  );

  broadcastUpdateTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess),
      map((action) => {
        this.toastService.success(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
          )
        );
        return AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess(action.payload);
      })
    )
  );

  broadcastDeleteLineItemsByAnnotationsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess),

        map(() => {
          this.toastService.success(
            this.translocoService.translate(
              'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
            )
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemsByChangingAnnotationGroupsFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroupsFailure),
      map(() => {
        this.toastService.error(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure'
          )
        );
        return AnnotationCommands.reloadAnnotationGroups();
      })
    )
  );

  setTakeoffInProgressQty$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.setTakeoffInProgressQty),
        tap((action) => {
          this.broadcastService.publish(
            CoreTakeoffAction.updateTakeoffCount({ quantity: action.qty?.countedCount || null })
          );
          this.broadcastService.publish(
            CoreTakeoffAction.updateTakeoffLength({ quantity: action.qty?.countedLength || null })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastCancelLinkAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.cancelLinkAnnotation),
        map(() => this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCancelLinkAnnotation()))
      ),
    { dispatch: false }
  );

  broadcastToggleTakeoffToolbar$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.toggleTakeoffOnDrawingCompare),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({
              toggleTakeoff: action.payload.toggleTakeoff,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastTakeoffSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess),
        map((action) => {
          const itemDescription = action.description;
          this.toastService.success(
            this.translocoService.translate('takeoffSplitWindowDataAccess.takeoff.takeoffSuccess', { itemDescription })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastTakeoffThroughSagaSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess),
        map((action) => {
          const itemDescription = action.itemDescription;
          this.toastService.success(
            this.translocoService.translate('takeoffSplitWindowDataAccess.takeoff.takeoffSuccess', { itemDescription })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess),
        map((action) => {
          const itemDescription = action.itemDescription;
          const numberOfFittings = action.numberOfFittings;
          this.toastService.success(
            this.translocoService.translate(
              'takeoffSplitWindowDataAccess.takeoff.takeoffWithAutomaticFittingsSuccess',
              {
                itemDescription,
                numberOfFittings,
              }
            )
          );
        })
      ),
    { dispatch: false }
  );

  broadcastTakeoffFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('takeoffSplitWindowDataAccess.takeoff.takeoffFailure')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastSaveAnnotationGroupsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationEvents.saveAnnotationGroupsSuccess),
        map((action) =>
          this.broadcastService.publish(AnnotationCommands.syncSaveAnnotationGroupsSuccess(action.payload))
        )
      ),
    { dispatch: false }
  );

  broadcastIsWindowDrawingLoaded$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.setIsWindowDrawingLoaded),
        map((action) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded({
              isWindowDrawingLoaded: action.isWindowDrawingLoaded,
            })
          );
        })
      ),
    { dispatch: false }
  );

  isWindowDrawingDisabled$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.setIsWindowDrawingDisabled),
        map((action) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled({
              isWindowDrawingDisabled: action.isWindowDrawingDisabled,
            })
          );
        })
      ),
    { dispatch: false }
  );

  selectAnnotationByEstimateLineItemId$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.selectAnnotationByEstimateLineItemId),
        map((action) => {
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({
              selectedLineItemId: action.selectedLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  updateTakeoffByScaleChange$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.updateTakeoffByScaleChange),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChange({
              estimateId: action.estimateId,
              scale: action.scale,
              drawingId: action.drawingId,
              scaleMultiplier: action.scaleMultiplier,
            })
          )
        )
      ),
    { dispatch: false }
  );

  commitGraphicalTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.commitGraphicalTakeoff),
        map(() => this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCommitGraphicalTakeoff()))
      ),
    { dispatch: false }
  );

  selectDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.selectDrawing),
        map((action) => {
          this.broadcastService.publish(DrawingCommands.selectDrawing({ drawingId: action.drawingId }));
          this.broadcastService.publish(AnnotationCommands.loadAnnotationGroupsForDrawing(action.drawingId));
        })
      ),
    { dispatch: false }
  );
}
