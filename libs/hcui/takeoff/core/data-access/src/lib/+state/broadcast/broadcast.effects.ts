import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as BroadcastEvent from './broadcast.actions';
import { countUpdated, lengthUpdated } from '../takeoff-measure/takeoff-measure.actions';
import * as TakeoffPricingAction from '../takeoff-pricing/takeoff-pricing.actions';
import * as TakeoffLaborAction from '../takeoff-labor/takeoff-labor.actions';

/**
 * Publishes feature level events that are important to consumers of takeoff
 * @remarks Responsibile for consolidating multiple commands / events into single feature events
 * */
@Injectable()
export class BroadcastEffects {
  takeoffCountChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(countUpdated),
      map((action) => BroadcastEvent.takeoffCountChanged({ updatedValue: action.count }))
    )
  );

  takeoffLengthChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(lengthUpdated),
      map((action) => BroadcastEvent.takeoffLengthChanged({ updatedValue: action.length }))
    )
  );

  takeoffPriceChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffPricingAction.priceUpdated),
      map((action) => BroadcastEvent.takeoffPriceChanged({ updatedValue: action.price }))
    )
  );

  takeoffPriceQuantityChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffPricingAction.priceQuantityUpdated),
      map((action) => BroadcastEvent.takeoffPriceQuantityChanged({ updatedValue: action.priceQuantity }))
    )
  );

  takeoffPriceCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffPricingAction.priceCleared),
      map((action) => BroadcastEvent.takeoffPriceCleared())
    )
  );

  takeoffPriceQuantityCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffPricingAction.priceQuantityCleared),
      map((action) => BroadcastEvent.takeoffPriceQuantityCleared())
    )
  );

  takeoffLaborChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffLaborAction.laborHoursUpdated),
      map((action) => BroadcastEvent.takeoffLaborChanged({ updatedValue: action.labor }))
    )
  );

  takeoffLaborUnitChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffLaborAction.laborQuantityUpdated),
      map((action) => BroadcastEvent.takeoffLaborUnitChanged({ updatedValue: action.laborUnit }))
    )
  );

  takeoffLaborCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffLaborAction.laborHoursCleared),
      map((action) => BroadcastEvent.takeoffLaborCleared())
    )
  );

  takeoffLaborUnitCleared$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TakeoffLaborAction.laborQuantityCleared),
      map((action) => BroadcastEvent.takeoffLaborUnitCleared())
    )
  );

  constructor(private actions$: Actions) {}
}
