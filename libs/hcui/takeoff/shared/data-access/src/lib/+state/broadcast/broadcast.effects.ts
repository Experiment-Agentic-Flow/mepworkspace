import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, withLatestFrom } from 'rxjs/operators';
import { broadcastEvents } from './broadcast.actions';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { updateLabor, updateLaborUnit } from '../takeoff-labor/takeoff-labor.actions';
import { SharedTakeoffFacade } from '../shared-takeoff.facade';

/**
 * Publishes feature level events that are important to consumers of takeoff
 * @remarks Responsibile for consolidating multiple commands / events into single feature events
 * */
@Injectable()
export class BroadcastEffects {
  takeoffCountChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffCountUpdated),
      map((action) => broadcastEvents.takeoffCountChanged({ updatedValue: action.count }))
    )
  );

  takeoffLengthChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffLengthUpdated),
      map((action) => broadcastEvents.takeoffLengthChanged({ updatedValue: action.length }))
    )
  );

  takeoffLaborChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateLabor),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$),
      map(([action, activeTakeoff]) => broadcastEvents.takeoffLaborChanged({ updatedValue: (activeTakeoff.count ||activeTakeoff.length )}))
    )
  );

  takeoffLaborUnitChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateLaborUnit),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$),
      map(([action, activeTakeoff]) => broadcastEvents.takeoffLaborUnitChanged({ updatedValue: (activeTakeoff.count||activeTakeoff.length) }))
    )
  );

  constructor(private actions$: Actions, private sharedTakeoffFacade: SharedTakeoffFacade,) {}
}
