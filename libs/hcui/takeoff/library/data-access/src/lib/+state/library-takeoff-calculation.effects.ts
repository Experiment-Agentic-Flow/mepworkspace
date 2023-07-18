import { Injectable } from '@angular/core';
import { SharedTakeoffFacade, broadcastEvents } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { filter, map, mapTo, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffFacade } from './library-takeoff.facade';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/shared/util';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';
import { Store } from '@ngrx/store';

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
          SharedTakeoffAction.takeoffPriceCalculated({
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
      ofType(broadcastEvents.takeoffCountChanged, broadcastEvents.takeoffLengthChanged),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$, this.libraryTakeoffFacade.contentCatalog$),
      filter(
        ([action, activeTakeoff, contentCatalog]) =>
          contentCatalog === activeTakeoff.catalog && action.updatedValue >= 0
      ),
      switchMap(([action, takeoff]) => {
        return of(
          SharedTakeoffAction.takeoffLaborCalculated({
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
      switchMap((action) =>
        this.store.select(LibraryTakeoffQuery.getSelectedSizePriceLabor).pipe(take(1))
      ),
      withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$),
      map(([size, takeoff]) => {
        const quantity = takeoff.count || takeoff.length;
        return SharedTakeoffAction.takeoffPriceAndLaborCalculated({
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
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private store: Store
  ) {}
}
