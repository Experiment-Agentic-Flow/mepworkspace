import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import { broadcastEvents } from './broadcast.actions';
import { takeoffCountUpdated, takeoffLengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import { takeoffPriceUpdated, takeoffPriceQuantityUpdated } from '../takeoff-pricing/takeoff-pricing.actions';

/**
 * Publishes feature level events that are important to consumers of takeoff
 * @remarks Responsibile for consolidating multiple commands / events into single feature events
 * */
@Injectable()
export class BroadcastEffects {
  takeoffCountChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffCountUpdated, takeoffLengthUpdated),
      map(() => broadcastEvents.takeoffQuantityChanged())
    )
  );

  takeoffPriceChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(takeoffPriceUpdated, takeoffPriceQuantityUpdated),
      map(() => broadcastEvents.takeoffPricingChanged())
    )
  );

  constructor(private actions$: Actions) {}
}
