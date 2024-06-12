import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as SplitPrimaryDrawingBroadcastActions from './split-primary-drawing-broadcast.actions';
import * as SplitPrimaryDrawingActions from './split-primary-drawing.actions';

@Injectable()
export class SplitPrimaryDrawingBroadcastEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  combinePrimaryDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.combinePrimaryDrawing),
        map(() => this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCombinePrimaryDrawing()))
      ),
    { dispatch: false }
  );

  linkLineItemAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.linkLineItemAnnotation),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation({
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
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('splitPrimaryDrawingDataAccess.linkAnnotation.failedLink')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUnlinkAnnotationFailed$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('splitPrimaryDrawingDataAccess.unlinkAnnotation.failedUnlink')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateScale$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.updateScale),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({
              drawingId: action.payload.drawingId,
              scaleMultiplier: action.payload.scaleMultiplier,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastStartDeleteTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.startDeleteTakeoff),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff({
              estimateLineItemId: action.payload.estimateLineItemId,
              annotationGroupId: action.payload.annotationGroupId,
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
        ofType(SplitPrimaryDrawingActions.commitTakeoff),
        map(() =>
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing())
        )
      ),
    { dispatch: false }
  );

  broadcastCancelTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.cancelTakeoff),
        map(() =>
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing())
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.updateLineItemByChangingAnnotationGroup),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup({
              itemIds: action.payload.itemIds,
              annotationDetails: action.payload.annotationDetails,
            })
          )
        )
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemByChangingAnnotationGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupSuccess),

        map(() => {
          this.toastService.success(
            this.translocoService.translate(
              'splitPrimaryDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess'
            )
          );
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemByChangingAnnotationGroupFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroupFailure),
        map(() => {
          this.toastService.error(
            this.translocoService.translate(
              'splitPrimaryDrawingDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure'
            )
          );
        })
      ),
    { dispatch: false }
  );

  broadcastSetCurrentAnnotationGroup$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.setCurrentAnnotationGroup),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup({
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
        ofType(SplitPrimaryDrawingActions.cancelLinkAnnotation),
        map(() => this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCancelLinkAnnotation()))
      ),
    { dispatch: false }
  );

  broadcastToggleTakeoffToolbar$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.toggleTakeoffOnDrawingCompare),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({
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
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffSuccess),
        map((action) => {
          const itemDescription = action.description;
          this.toastService.success(
            this.translocoService.translate('splitPrimaryDrawingDataAccess.takeoff.takeoffSuccess', { itemDescription })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastTakeoffThroughSagaSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess),
        map((action) => {
          const itemDescription = action.itemDescription;
          this.toastService.success(
            this.translocoService.translate('splitPrimaryDrawingDataAccess.takeoff.takeoffSuccess', { itemDescription })
          );
        })
      ),
    { dispatch: false }
  );

  broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess),
        map((action) => {
          const itemDescription = action.itemDescription;
          const numberOfFittings = action.numberOfFittings;
          this.toastService.success(
            this.translocoService.translate(
              'splitPrimaryDrawingDataAccess.takeoff.takeoffWithAutomaticFittingsSuccess',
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
        ofType(SplitPrimaryDrawingBroadcastActions.broadcastTakeoffFailure),
        map(() => {
          this.toastService.error(
            this.translocoService.translate('splitPrimaryDrawingDataAccess.takeoff.takeoffFailure')
          );
        })
      ),
    { dispatch: false }
  );

  broadcastSaveAnnotationGroups$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.saveAnnotationGroups),
        map((action) =>
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSaveAnnotationGroups(action.payload)
          )
        )
      ),
    { dispatch: false }
  );

  broadcastIsPrimaryDrawingLoaded$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.setIsPrimaryDrawingLoaded),
        map((action) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingLoaded({
              isPrimaryDrawingLoaded: action.isPrimaryDrawingLoaded,
            })
          );
        })
      ),
    { dispatch: false }
  );

  isPrimaryDrawingDisabled$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.setIsPrimaryDrawingDisabled),
        map((action) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetIsPrimaryDrawingDisabled({
              isPrimaryDrawingDisabled: action.isPrimaryDrawingDisabled,
            })
          );
        })
      ),
    { dispatch: false }
  );


    selectAnnotationByEstimateLineItemId$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SplitPrimaryDrawingActions.selectAnnotationByEstimateLineItemId),                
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

}
