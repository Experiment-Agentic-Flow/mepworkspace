import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { broadcastEvents } from './broadcast.actions';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { takeoffPriceUpdated, takeoffPriceQuantityUpdated, takeoffPriceCleared, takeoffPriceQuantityCleared } from '../takeoff-pricing/takeoff-pricing.actions';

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

  takeoffPriceChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffPriceUpdated),
      map((action) => broadcastEvents.takeoffPriceChanged({ updatedValue: action.price }))
    )
  );

  takeoffPriceQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffPriceQuantityUpdated),
      map((action) => broadcastEvents.takeoffPriceQuantityChanged({ updatedValue: action.priceQuantity }))
    )
  );

  takeoffPriceCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffPriceCleared),
      map((action) => broadcastEvents.takeoffPriceCleared())
    )
  );

  takeoffPriceQuantityCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffPriceQuantityCleared),
      map((action) => broadcastEvents.takeoffPriceQuantityCleared())
    )
  );

  constructor(private actions$: Actions) {}
}
