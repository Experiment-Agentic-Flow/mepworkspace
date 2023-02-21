import { Injectable } from '@angular/core';
import { broadcastEvents, SharedTakeoffFacade, takeoffPriceCalculated } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LibraryTakeoffPricingEffects {
  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(broadcastEvents.takeoffCountChanged, broadcastEvents.takeoffLengthChanged),
      filter((action) => action.updatedValue >= 0),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$),
      switchMap(([action, takeoff]) => {
        return of(takeoffPriceCalculated({ priceTotal: this.calculateTotalPrice(takeoff.pricing.price, action.updatedValue, takeoff.pricing.priceQuantity) }));
      })
    )
  );

  constructor(private actions$: Actions, private sharedTakeoffFacade: SharedTakeoffFacade) {}

  calculateTotalPrice(price: number, quantity: number,priceQuantity: number): number {
    const validCalculationTerms = price && quantity && priceQuantity;
    
    //possibly will be calculated server side on a later iteration
    return validCalculationTerms ? (price * quantity) / priceQuantity : 0;
  };

}