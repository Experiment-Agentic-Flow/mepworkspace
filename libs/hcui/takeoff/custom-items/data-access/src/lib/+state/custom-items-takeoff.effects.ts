import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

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
      map((action) =>
        SharedTakeoffActions.takeoffContentLoading({ catalog: action.content.catalog, itemId: action.content.itemId })
      )
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.contentSelected, CustomItemsTakeoffAction.createCustomItem),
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
}
