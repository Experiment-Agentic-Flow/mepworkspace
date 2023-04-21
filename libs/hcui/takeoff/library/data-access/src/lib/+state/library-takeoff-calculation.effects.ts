import { Injectable } from '@angular/core';
import {
  broadcastEvents,
  SharedTakeoffFacade,
  takeoffPriceCalculated,
  takeoffLaborCalculated,
} from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffFacade } from './library-takeoff.facade';

@Injectable()
export class LibraryTakeoffCalculationEffects {
  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(broadcastEvents.takeoffCountChanged, broadcastEvents.takeoffLengthChanged),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$, this.libraryTakeoffFacade.contentCatalog$),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          takeoffPriceCalculated({
            priceTotal: this.calculateTotalPrice(
              takeoff.pricing.price,
              action.updatedValue,
              takeoff.pricing.priceQuantity
            ),
          })
        );
      })
    )
  );

  recalculateLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(broadcastEvents.takeoffCountChanged, broadcastEvents.takeoffLengthChanged),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$, this.libraryTakeoffFacade.contentCatalog$),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          takeoffLaborCalculated({
            laborTotal: this.calculateTotalLabor(takeoff.labor.labor, action.updatedValue, takeoff.labor.laborQuantity),
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade
  ) {}

  private calculateTotalPrice(price: number, quantity: number, priceQuantity: number): number {
    const validCalculationTerms = price && quantity && priceQuantity;

    //possibly will be calculated server side on a later iteration
    return validCalculationTerms ? this.roundToDecimals((price * quantity) / priceQuantity, 2) : 0;
  }

  private calculateTotalLabor(labor: number, quantity: number, laborUnit: number): number {
    const validCalculationTerms = labor && laborUnit && quantity;

    //possibly will be calculated server side on a later iteration
    return validCalculationTerms ? this.roundToDecimals((labor * quantity) / laborUnit, 3) : 0;
  }

  private roundToDecimals(value: number, decimals: number): number {
    const p = Math.pow(10, decimals);
    return Math.round(value * p) / p;
  }
}
