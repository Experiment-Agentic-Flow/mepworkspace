import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class HvacTakeoffEffects {
  constructor(private actions$: Actions) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.content.catalog, itemId: action.content.itemId}))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.id,
            measureType: action.content.measureType.toLowerCase() === "count" ? ItemMeasureType.Count : action.content.measureType,
            manufacturer: action.content.manufacturer,
            itemType: action.content.itemType
          },
        })
      )
    )
  );
}
