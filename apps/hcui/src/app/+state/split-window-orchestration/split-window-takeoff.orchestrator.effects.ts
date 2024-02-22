import { Injectable } from '@angular/core';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import {
  AutomaticFittingsActions,
  AutomaticFittingsBroadcastActions,
  AutomaticFittingsToggleActions,
  AutomaticFittingsToggleBroadcastActions,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import * as TakeoffActions from '@hcworkspace/hcui/takeoff/core/data-access';
import * as TakeoffMeasureActions from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffAction, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as AnnotationAction from '@hcworkspace/shared/estimating/annotations/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import * as EstimateTakeoffActions from '@hcworkspace/takeoff/estimate/data-access';
import * as GraphicalTakeoffActions from '@hcworkspace/takeoff/graphical/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowTakeOffOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {}

  broadcastSetCurrentAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastSetCurrentAnnotationGroup),
      map((action) => {
        return AnnotationAction.setCurrentAnnotationGroup(action.payload.currentAnnotation);
      })
    )
  );

  broadcastCancelTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing),
      map(() => {
        return CoreTakeoffAction.cancelTakeoff();
      })
    )
  );

  setActiveTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.CoreTakeoffAction.detailsLoaded),
        withLatestFrom(
          this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$,
          this.coreTakeoffFacade.takeoffStarted$
        ),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _, takeoffStarted]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSetActiveTakeoff({
              itemDescription: action.details.description,
              estimateLineItemId: action.details.itemId,
              measureType: action.details.measureType,
              takeoffIdValue: takeoffStarted.id,
              isInEditMode: (<any>takeoffStarted).isInEditMode,
            })
          );
        })
      ),
    { dispatch: false }
  );

  cancelTakeoff$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffActions.panelCancelled, TakeoffActions.panelClosed),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCancelTakeoffFromSplitTakeoff());
        })
      ),
    { dispatch: false }
  );

  broadcastUpdateLineItemByChangingAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SplitPrimaryDrawingBroadcastActions.broadcastUpdateLineItemByChangingAnnotationGroup),
      map((action) => {
        const itemIds = action.payload.itemIds;
        const annotationDetails = action.payload.annotationDetails;
        return GraphicalTakeoffActions.updateLineItemByChangingAnnotationGroup({
          itemIds: itemIds,
          annotationDetails: annotationDetails,
        });
      })
    )
  );

  selectAnnotationByEstimateLineItemId$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EstimateTakeoffActions.selectAnnotationByEstimateLineItemId),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({
              selectedLineItemId: action.selectedLineItemId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  measureTypeChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TakeoffActions.MeasureTakeoffAction.measureTypeSelected,
          TakeoffActions.CoreTakeoffAction.measureTypeChanged
        ),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          this.broadcastService.publish(
            SplitPrimaryDrawingBroadcastActions.broadcastChangeMeasureType({
              measureType: action.measureType,
            })
          );
        })
      ),
    { dispatch: false }
  );

  lengthCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.lengthCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastLengthCleared());
        })
      ),
    { dispatch: false }
  );

  countCleared$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TakeoffMeasureActions.MeasureTakeoffAction.countCleared),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          this.broadcastService.publish(SplitPrimaryDrawingBroadcastActions.broadcastCountCleared());
        })
      ),
    { dispatch: false }
  );

  generateFittingsToggleInit$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsToggleActions.generateFittingsToggleInit),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          return this.broadcastService.publish(
            AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggleInit()
          );
        })
      ),
    { dispatch: false }
  );

  generateFittingsToggled$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsToggleActions.generateFittingsToggled),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(() => {
          return this.broadcastService.publish(
            AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggled()
          );
        })
      ),
    { dispatch: false }
  );

  addConnector$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsActions.addConnector),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([action, _]) => {
          return this.broadcastService.publish(
            AutomaticFittingsBroadcastActions.broadcastAddConnector({
              connector: action.connector,
              lineSegment: action.lineSegment,
              groupInformation: action.groupInformation,
            })
          );
        })
      ),
    { dispatch: false }
  );

  removeLastConnector$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsActions.removeLastConnector),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([_, __]) => {
          return this.broadcastService.publish(AutomaticFittingsBroadcastActions.broadcastRemoveLastConnector());
        })
      ),
    { dispatch: false }
  );

  clearSolutions$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsActions.clearSolutions),
        withLatestFrom(this.splitPrimaryDrawingFacade.isPrimaryDrawingDetached$),
        filter(([_, isPrimaryDrawingDetached]) => isPrimaryDrawingDetached),
        map(([_, __]) => {
          return this.broadcastService.publish(AutomaticFittingsBroadcastActions.broadcastClearSolutions());
        })
      ),
    { dispatch: false }
  );
}
