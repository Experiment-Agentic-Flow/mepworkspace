import { Injectable } from '@angular/core';
import { CoreTakeoffAction, CoreTakeoffBroadcast, CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/core/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { filter, map, switchMap, take, withLatestFrom } from 'rxjs/operators';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

@Injectable()
export class LibraryTakeoffCalculationEffects {
  recalculatePricing$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffBroadcast.takeoffCountChanged, CoreTakeoffBroadcast.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$, this.store.select(LibraryTakeoffQuery.getContentCatalog)),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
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

  pricingLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffAction.pricingLoaded),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$),
      filter(
        ([action, activeTakeoff]) => activeTakeoff.count > 0 || activeTakeoff.length > 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.priceTotalCalculated({
            priceTotal: PriceAndLaborTotals.calculateTotalPrice(
              action.price,
              takeoff.count || takeoff.length,
              action.priceQuantity
            ),
          })
        );
      })
    )
  );

  laborLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffAction.laborLoaded),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$),
      filter(
        ([action, activeTakeoff]) => activeTakeoff.count > 0 || activeTakeoff.length > 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          CoreTakeoffAction.laborTotalCalculated({
            laborTotal: PriceAndLaborTotals.calculateTotalLabor(
              action.labor,
              takeoff.count || takeoff.length,
              action.laborQuantity
            ),
          })
        );
      })
    )
  );

  recalculateLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CoreTakeoffBroadcast.takeoffCountChanged, CoreTakeoffBroadcast.takeoffLengthChanged),
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$, this.store.select(LibraryTakeoffQuery.getContentCatalog)),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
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
      withLatestFrom(this.coreTakeoffFacade.activeTakeoff$),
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

  constructor(private actions$: Actions, private coreTakeoffFacade: CoreTakeoffFacade, private store: Store) {}
}
