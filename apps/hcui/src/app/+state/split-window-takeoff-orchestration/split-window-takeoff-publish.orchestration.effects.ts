import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationBroadcastActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowTakeoffPublishOrchestrationEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  // showDrawingSnackbarInPrimaryDrawingWindow$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.showLinkLineItemSnackbar),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastShowSnackbarToLinkAnnotation({
  //             selectedLineItemId: action.selectedLineItemId,
  //             itemDescription: action.itemDescription,
  //             lineItemType: action.lineItemType,
  //           })
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // selectAnnotationByEstimateLineItemId$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(EstimateTakeoffActions.selectAnnotationByEstimateLineItemId),
  //       map((action) => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({
  //             selectedLineItemId: action.selectedLineItemId,
  //           })
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // linkAnnotationSuccess$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.linkLineItemAnnotationSuccess),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         const bcAction = AnnotationBroadcastActions.broadcastLinkAnnotationSuccess(
  //           action.linkInformation.estimateLineItemId,
  //           action.linkInformation.annotationGroupId,
  //           action.linkInformation.itemDescription
  //         );
  //         this.broadcastService.publish(bcAction);
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // linkLineItemAnnotationFailed$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.linkLineItemAnnotationFailed),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed());
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // unlinkAnnotationSuccess$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.unlinkLineItemAnnotationSuccess),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(
  //           AnnotationBroadcastActions.broadcastUnlinkAnnotationSuccess([
  //             { takeoffId: action.unlinkInformation.estimateLineItemId },
  //           ])
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // unlinkAnnotationFailed$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.unlinkAnnotationFailed),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastUnlinkAnnotationFailed());
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // setActiveTakeoff$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
  //       withLatestFrom(
  //         this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$,
  //         this.coreTakeoffFacade.takeoffStarted$
  //       ),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _, takeoffStarted]) => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
  //             itemDescription: action.details.description,
  //             estimateLineItemId: action.details.itemId,
  //             measureType: action.details.measureType,
  //             takeoffIdValue: takeoffStarted.id,
  //           })
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // cancelTakeoff$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffActions.panelCancelled, TakeoffActions.panelClosed),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitTakeoff());
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // measureTypeChanged$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(
  //         TakeoffActions.MeasureTakeoffAction.measureTypeSelected,
  //         TakeoffActions.CoreTakeoffAction.measureTypeChanged
  //       ),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
  //             measureType: action.measureType,
  //           })
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // deleteTakeoffSuccess$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.deleteTakeoffSuccess),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(
  //         ([action, isPrimaryDrawingDetached]) => action.deleteInformation.annotationGroupId && isPrimaryDrawingDetached
  //       ),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(
  //           AnnotationBroadcastActions.broadcastDeleteTakeoffSuccess(action.deleteInformation.annotationGroupId)
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // deleteTakeoffFailed$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffOrchestratorActions.deleteTakeoffFailed),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(([action, _]) => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastDeleteTakeoffFailed({
  //             annotationGroupId: action.deleteErrorInformation.annotationGroupId,
  //           })
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // deleteLineItemsByAnnotationsFailed$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(EstimateTakeoffActions.estimateTakeoffError),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsFailed()
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // deleteLineItemsByAnnotationsSuccess$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(
  //           SplitPrimaryDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess()
  //         );
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // lengthCleared$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared());
  //       })
  //     ),
  //   { dispatch: false }
  // );

  // countCleared$ = createEffect(
  //   () =>
  //     this.actions$.pipe(
  //       ofType(TakeoffMeasureActions.MeasureTakeoffAction.countCleared),
  //       withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
  //       filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
  //       map(() => {
  //         this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCountCleared());
  //       })
  //     ),
  //   { dispatch: false }
  // );
}
