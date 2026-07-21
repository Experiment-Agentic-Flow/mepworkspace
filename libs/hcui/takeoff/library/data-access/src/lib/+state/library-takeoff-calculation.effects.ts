import { inject, Injectable } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CoreTakeoffAction, CoreTakeoffBroadcast } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/core/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

@Injectable()
export class LibraryTakeoffCalculationEffects {
  private coreTakeoffApi = inject(CoreTakeoffApi);

  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffBroadcast.takeoffCountChanged, CoreTakeoffBroadcast.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$, this.store.select(LibraryTakeoffQuery.getContentCatalog)),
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

  recalculateLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffBroadcast.takeoffCountChanged, CoreTakeoffBroadcast.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$, this.store.select(LibraryTakeoffQuery.getContentCatalog)),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue != null && action.updatedValue != undefined
      ),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.laborTotalCalculated({
            laborTotal: PriceAndLaborTotals.calculateTotalLabor(
              takeoff.labor.labor,
              action.updatedValue,
              takeoff.labor.laborQuantity
            ),
          })
        );
      })
    )
  );

  calculateSelectedSizePriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.sizeSelected),
      switchMap((_) => this.store.select(LibraryTakeoffQuery.getSelectedSizePriceLabor).pipe(take(1))),
      withLatestFrom(this.coreTakeoffApi.activeTakeoff$),
      map(([size, takeoff]) => {
        const quantity = takeoff.count || takeoff.length;
        return CoreTakeoffAction.priceAndLaborCalculated({
          price: size.unitPrice,
          priceQuantity: takeoff.pricing.priceQuantity,
          priceTotal: PriceAndLaborTotals.calculateTotalPrice(size.unitPrice, quantity, takeoff.pricing.priceQuantity),
          labor: size.laborHours,
          laborQuantity: takeoff.labor.laborQuantity,
          laborTotal: PriceAndLaborTotals.calculateTotalLabor(size.laborHours, quantity, takeoff.labor.laborQuantity),
        });
      })
    )
  );

  constructor(
    private actions$: Actions,
    private store: Store
  ) {}
}
