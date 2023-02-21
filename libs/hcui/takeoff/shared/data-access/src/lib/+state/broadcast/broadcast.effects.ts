import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map } from 'rxjs/operators';
import { broadcastEvents } from './broadcast.actions';
import { cancelTakeoff } from '../shared-takeoff.actions';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';

/**
 * Publishes feature level events that are important to consumers of takeoff
 * @remarks Responsibile for consolidating multiple commands / events into single feature events
 * */
@Injectable()
export class BroadcastEffects {
  takeoffCountChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffCountUpdated),
      filter((action) => action.count !== undefined && action.count !== null),
      map((action) => broadcastEvents.takeoffCountChanged({ updatedValue: action.count }))
    )
  );

  takeoffLengthChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffLengthUpdated),
      filter((action) => action.length !== undefined && action.length !== null),
      map((action) => broadcastEvents.takeoffLengthChanged({ updatedValue: action.length }))
    )
  );
  
  constructor(private actions$: Actions, private store: Store<any>) {}
}
