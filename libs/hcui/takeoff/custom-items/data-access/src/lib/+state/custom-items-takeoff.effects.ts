import { Injectable } from '@angular/core';
import { ContentItem } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';

@Injectable()
export class CustomItemsTakeoffEffects {
  constructor(private actions$: Actions) {}

  takeoffSelectedCustomItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.customItemSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.customItemSelected),
      //withLatestFrom(this.stateService.contentProviders$),
      // switchMap(([action, providers]) => {
      //   return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      // }),
      map((content) => CustomItemsTakeoffAction.customItemDetailsLoaded({ content: {} as ContentItem }))
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomItemsTakeoffAction.customItemDetailsLoaded),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturerName,
          },
        })
      )
    )
  );
}
