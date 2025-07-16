import { Injectable } from '@angular/core';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffBroadcastActions from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffOrchestratorEvents } from '@hcworkspace/takeoff/orchestrator/api';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap } from 'rxjs/operators';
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
        map(() =>
          this.broadcastService.publish(SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing())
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

  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.updateLineItemByChangingAnnotationGroup),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
              itemIds: action.payload.itemIds,
              annotationDetails: action.payload.annotationDetails,
              actionType: action.payload.actionType,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateAnnotationGroupSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupSuccess),
      map((action) => {
        this.toastService.success(
          this.translocoService.translate(
            'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
          )
        );
        return AnnotationCommands.syncSavedAnnotationGroups([action.payload.annotationGroup]);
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

  broadcastUpdateLineItemByChangingAnnotationGroupFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure),
        map(() => {
          this.toastService.error(
            this.translocoService.translate(
              'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure'
            )
          );
        })
      ),
    { dispatch: false }
  );

  broadcastSetCurrentAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.setCurrentAnnotationGroup),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
              currentAnnotation: action.payload.currentAnnotation,
            })
          )
        )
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

  broadcastSaveAnnotationGroups$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitWindowDrawingActions.saveAnnotationGroups),
        map((action) =>
          this.broadcastService.publish(
            SplitWindowDrawingBroadcastActions.broadcastSaveAnnotationGroups(action.payload)
          )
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

  broadcastUpdateTakeoffByScaleChangeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChangeSuccess),
      map(() => AnnotationCommands.reloadAnnotationGroups())
    )
  );

  // TO DO:
  // After TruEst_DEV_ScaleChange is deleted, the broadcastRefreshAuditTrailGrid$ effect needs to be removed.
  broadcastRefreshAuditTrailGrid$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffOrchestratorEvents.updateScaleSuccess),
        switchMap((action) => [
          this.broadcastService.publish(EstimateTakeoffBroadcastActions.broadcastRefreshAuditTrailGrid()),
          this.broadcastService.publish(
            EstimateTakeoffBroadcastActions.broadcastRefreshDetailedAuditTrailGrid({ drawingId: action.drawingId })
          ),
        ])
      ),
    { dispatch: false }
  );
}
