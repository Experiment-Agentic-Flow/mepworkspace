import { Injectable } from '@angular/core';
import {
  AutomaticFittingsActions,
  AutomaticFittingsBroadcastActions,
  AutomaticFittingsToggleActions,
  AutomaticFittingsToggleBroadcastActions,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';

@Injectable()
export class SplitWindowTakeoffAutomaticFittingsOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitWindowDrawingFacade: SplitWindowDrawingFacade
  ) {}

  setAutoFittingsSupported$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsActions.setAutoFittingsSupported),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        tap(([{ isSupported }]) => {
          this.broadcastService.publish(
            AutomaticFittingsToggleBroadcastActions.broadcastSetAutoFittingsSupported({ isSupported })
          );
        })
      ),
    { dispatch: false }
  );

  generateFittingsToggled$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsToggleActions.generateFittingsToggled),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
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
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([action, __]) => {
          return this.broadcastService.publish(
            AutomaticFittingsBroadcastActions.broadcastRemoveLastConnector({
              hasBend: action.hasBend,
              connectorId: action.connectorId,
              lineId: action.lineId,
            })
          );
        })
      ),
    { dispatch: false }
  );

  clearSolutions$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutomaticFittingsActions.clearSolutions),
        withLatestFrom(this.splitWindowDrawingFacade.isWindowDrawingDetached$),
        filter(([_, isWindowDrawingDetached]) => isWindowDrawingDetached),
        map(([_, __]) => {
          return this.broadcastService.publish(AutomaticFittingsBroadcastActions.broadcastClearSolutions());
        })
      ),
    { dispatch: false }
  );
}
