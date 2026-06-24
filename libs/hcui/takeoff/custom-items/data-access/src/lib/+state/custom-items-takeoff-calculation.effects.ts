import { inject, Injectable } from '@angular/core';
import {
  CoreTakeoffBroadcast,
  CoreTakeoffAction,
} from '@hcworkspace/hcui/takeoff/core/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/core/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';

@Injectable()
export class CustomItemsTakeoffCalculationEffects {
  private coreTakeoffApi = inject(CoreTakeoffApi);

  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffBroadcast.takeoffCountChanged, CoreTakeoffBroadcast.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue != null && action.updatedValue != undefined
      ),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.priceTotalCalculated({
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
        CoreTakeoffBroadcast.takeoffPriceChanged,
        CoreTakeoffBroadcast.takeoffPriceQuantityChanged,
        CoreTakeoffBroadcast.takeoffPriceCleared,
        CoreTakeoffBroadcast.takeoffPriceQuantityCleared,
      ),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(([action, activeTakeoff, contentCatalog]) => contentCatalog === activeTakeoff.catalog),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.priceTotalCalculated({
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
        CoreTakeoffBroadcast.takeoffCountChanged,
        CoreTakeoffBroadcast.takeoffLengthChanged,
        CoreTakeoffBroadcast.takeoffLaborChanged,
        CoreTakeoffBroadcast.takeoffLaborUnitChanged,
        CoreTakeoffBroadcast.takeoffLaborCleared,
        CoreTakeoffBroadcast.takeoffLaborUnitCleared,
      ),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$, this.customItemsTakeoffFacade.contentCatalog$),
      filter(([action, activeTakeoff, contentCatalog]) => contentCatalog === activeTakeoff.catalog),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.laborTotalCalculated({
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
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade
  ) {}
}
