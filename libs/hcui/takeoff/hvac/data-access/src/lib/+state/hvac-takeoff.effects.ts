import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Store } from '@ngrx/store';
import * as HvacTakeoffQuery from './hvac-takeoff.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/shared/util';

@Injectable()
export class HvacTakeoffEffects {
  constructor(
    private sharedTakeoffFacade: SharedTakeoffActions.SharedTakeoffFacade,
    private actions$: Actions,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.contentItem.catalog, itemId: action.contentItem.itemId}))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.contentItem.catalog || "",
            catalogNumber: action.contentItem.catalogNumber,
            description: action.contentItem.itemDescription,
            itemId: (action.contentItem as any).id,
            measureType: action.contentItem.measureType.toLowerCase() as ItemMeasureType,
            manufacturer: (action.contentItem as any).manufacturer,
            itemType: action.contentItem.itemType
          },
        })
      )
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(HvacTakeoffQuery.getHvacTakeoffState), this.sharedTakeoffFacade.activeTakeoff$),
      map(([_, state, takeoff]) => {
        const line: Partial<EstimateLineItem> = {
          itemDescription: state.contentItem.itemDescription,
          catalog: (state.contentItem.catalog || "") as any,
          quantity: takeoff.count || takeoff.length,
          id: (state.contentItem as any).id
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );

  // calculateSelectedSizePriceLabor$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(HvacTakeoffAction.takeoffCommitted),
  //     withLatestFrom(this.sharedTakeoffFacade.activeTakeoff$),
  //     map(([size, takeoff]) => {
  //       const quantity = takeoff.count || takeoff.length;
  //       return SharedTakeoffActions.takeoffPriceAndLaborCalculated({
  //         price: 0,
  //         priceQuantity: takeoff.pricing.priceQuantity,
  //         priceTotal: PriceAndLaborTotals.calculateTotalPrice(0, quantity, takeoff.pricing.priceQuantity),
  //         labor: 0,
  //         laborQuantity: takeoff.labor.laborQuantity,
  //         laborTotal: PriceAndLaborTotals.calculateTotalLabor(0, quantity, takeoff.labor.laborQuantity),
  //       });
  //     })
  //   )
  // );
}
