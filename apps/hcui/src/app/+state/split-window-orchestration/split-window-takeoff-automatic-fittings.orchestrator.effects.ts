import { Injectable } from '@angular/core';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import {
  AutomaticFittingsActions,
  AutomaticFittingsBroadcastActions,
  AutomaticFittingsToggleActions,
  AutomaticFittingsToggleBroadcastActions,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, map, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class SplitWindowTakeoffAutomaticFittingsOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private broadcastService: BroadcastService,
    private splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade
  ) {}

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
