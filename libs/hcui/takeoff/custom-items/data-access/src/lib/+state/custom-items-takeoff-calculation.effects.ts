import { Injectable } from '@angular/core';
import {
  CoreTakeoffFacade,
  broadcastEvents,
  takeoffLaborCalculated,
  takeoffPriceCalculated,
} from '@hcworkspace/hcui/takeoff/core/data-access';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/core/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

@Injectable()
export class CustomItemsTakeoffCalculationEffects {
  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(broadcastEvents.takeoffCountChanged, broadcastEvents.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          takeoffPriceCalculated({
            priceTotal: PriceAndLaborTotals.calculateTotalPrice(
              takeoff.pricing.price,
              action.updatedValue,
              takeoff.pricing.priceQuantity
            ),
          })
        );
      })
    )
  );

  recalculateTotalPriceOnPricingChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        broadcastEvents.takeoffPriceChanged,
        broadcastEvents.takeoffPriceQuantityChanged,
        broadcastEvents.takeoffPriceCleared,
        broadcastEvents.takeoffPriceQuantityCleared
      ),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(([action, activeTakeoff, contentCatalog]) => contentCatalog === activeTakeoff.catalog),
      switchMap(([action, takeoff]) => {
        return of(
          takeoffPriceCalculated({
            priceTotal: PriceAndLaborTotals.calculateTotalPrice(
              takeoff.pricing.price,
              takeoff.count || takeoff.length,
              takeoff.pricing.priceQuantity
            ),
          })
        );
      })
    )
  );

  recalculateLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        broadcastEvents.takeoffCountChanged,
        broadcastEvents.takeoffLengthChanged,
        broadcastEvents.takeoffLaborChanged,
        broadcastEvents.takeoffLaborUnitChanged,
        broadcastEvents.takeoffLaborCleared,
        broadcastEvents.takeoffLaborUnitCleared
      ),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(([action, activeTakeoff, contentCatalog]) => contentCatalog === activeTakeoff.catalog),
      switchMap(([action, takeoff]) => {
        return of(
          takeoffLaborCalculated({
            laborTotal: PriceAndLaborTotals.calculateTotalLabor(
              takeoff.labor.labor,
              takeoff.count || takeoff.length,
              takeoff.labor.laborQuantity
            ),
          })
        );
      })
    )
  );

  constructor(
    private actions$: Actions,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}
}
