import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import * as SharedGraphicalActions from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class SplitPrimaryDrawingBroadcastOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private toastService: MepToastService,
    private translocoService: TranslocoService
  ) {}

  // broadcastLinkLineItemAnnotation$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotation),
  //     map((action) => {
  //       return TakeoffOrchestratorActions.linkLineItemAnnotation({
  //         linkItem: action.payload.linkItem,
  //       });
  //     })
  //   )
  // );

  // broadcastLinkAnnotationSuccess$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(AnnotationBroadcastActions.broadcastLinkAnnotationSuccess),
  //     map(() => {
  //       return SplitPrimaryDrawingActions.linkLineItemAnnotationCompleted();
  //     })
  //   )
  // );

  // broadcastUpdateScale$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale),
  //     map((action) => {
  //       return TakeoffOrchestratorActions.updateScale({
  //         drawingId: action.payload.drawingId,
  //         scaleMultiplierRatio: action.payload.scaleMultiplier,
  //       });
  //     })
  //   )
  // );

  // broadcastStartDeleteTakeoff$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastStartDeleteTakeoff),
  //     map((action) => {
  //       const deleteItem = {
  //         estimateLineItemId: action.payload.estimateLineItemId,
  //         annotationGroupId: action.payload.annotationGroupId,
  //         estimateId: action.payload.estimateId,
  //       };
  //       return TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem: deleteItem });
  //     })
  //   )
  // );

  // broadcastDeleteTakeoffFailure$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed),
  //       map((action) => {
  //         this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
  //         return SharedGraphicalActions.restoreAnnotationGroupInCanvas({
  //           groupId: action.payload.annotationGroupId,
  //         });
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // broadcastDeleteTakeoffSuccess$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess),
  //     map(() => {
  //       return SplitPrimaryDrawingActions.deleteTakeoffCompleted();
  //     })
  //   )
  // );

  // broadcastCancelTakeoff$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
  //     map(() => {
  //       return CoreTakeoffAction.cancelTakeoff();
  //     })
  //   )
  // );

  // broadcastDeleteLineItemsByAnnotations$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotations),
  //     map((action) => {
  //       const itemIds = action.payload.itemIds;
  //       const annotationDetails = action.payload.annotationDetails;
  //       return GraphicalTakeoffActions.deleteLineItemsByAnnotations({
  //         itemIds: itemIds,
  //         annotationDetails: annotationDetails,
  //       });
  //     })
  //   )
  // );

  // broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
  //   //in takeoff orchestator sa il pui
  //   this.actions$.pipe(
  //     ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
  //     map((action) => {
  //       return AnnotationAction.setCurrentAnnotationGroup(action.payload.currentAnnotation);
  //     })
  //   )
  // );
}
