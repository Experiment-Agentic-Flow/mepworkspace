import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { concatMap, filter, switchMap, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import * as LibraryTakeoffAction from './library-takeoff.actions';

@Injectable()
export class LibraryTakeoffEffects {
  loadDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedTakeoffActions.contentSelected),
      withLatestFrom(this.stateService.contentProviders$),
      filter(([action, providers]) => action.catalog !== Catalog.Assemblies),
      switchMap(([action, providers]) => {
        return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      }),
      concatMap((details) => {
        let mappedSizes: string[] = [];
        if (details.availableSizes?.length > 0) {
          mappedSizes = details.availableSizes.map((s) => s.size);
        } else if (!!details.size?.trim()) {
          mappedSizes = [details.size];
        }

        return [
          LibraryTakeoffAction.availableSizesLoaded({
            sizes: mappedSizes,
          }),
          SharedTakeoffActions.takeoffDetailsLoaded({
            takeoff: <ActiveTakeoff>{
              catalog: details.catalog,
              catalogNumber: details.catalogNumber,
              description: details.itemDescription,
              itemId: details.itemId,
              itemType: details.itemType,
              measureType: details.measureType,
              manufacturer: details.manufacturerName,
            },
          }),
          SharedTakeoffActions.takeoffPriceLoaded({ price: details.unitPrice, priceQuantity: details.priceQuantity }),
          SharedTakeoffActions.takeoffLaborLoaded({ labor: details.laborHours, laborUnit: details.laborQuantity }),
        ];
      })
    )
  );

  constructor(private actions$: Actions, private stateService: LibraryTakeoffDataAccessStateService) {}
}
