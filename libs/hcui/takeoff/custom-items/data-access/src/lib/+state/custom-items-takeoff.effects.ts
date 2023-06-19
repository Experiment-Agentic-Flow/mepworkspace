import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
@Injectable()
export class CustomItemsTakeoffEffects {
  constructor(private actions$: Actions) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffContentLoading({ catalog: action.content.catalog, itemId: action.content.itemId })
      )
    )
  );

  createCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.createCustomItem),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: Catalog.Custom, itemId: '' }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturer,
          },
        })
      )
    )
  );

  loadContentCreateCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.createCustomItem),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: Catalog.Custom,
            catalogNumber: '',
            description: '',
            itemId: '',
            measureType: ItemMeasureType.Count,
            manufacturer: '',
            itemType: ''
          },
        })
      )
    )
  );

  pricingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffPriceLoaded({
          price: action.content.unitPrice,
          priceQuantity: action.content.priceQuantity,
        })
      )
    )
  );

  laborDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffLaborLoaded({
          labor: action.content.labor,
          laborQuantity: action.content.laborQuantity,
        })
      )
    )
  );
}
