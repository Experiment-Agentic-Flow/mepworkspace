import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  DiscoveryHvacRectangularProvider,
  DiscoveryHvacRoundProvider,
} from '@hcworkspace/hcui/content-providers/feature';
//import { HvacTakeoffDetail } from '@hcworkspace/hcui/takeoff/hvac-takeoff/model';
import { SharedTakeoffActions } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { concatMap, delay, filter, switchMap, switchMapTo } from 'rxjs/operators';
import * as HvacTakeoffActions from './hvac-takeoff.actions';

@Injectable()
export class HvacTakeoffEffects {
  // commmitTakeoff$ = createEffect(() =>
  //   this.actions$.pipe(
  //     ofType(SharedTakeoffActions.takeoffCommitted),
  //     concatMap((_) => {
  //       return of(HvacTakeoffActions.takeoffCommitted());
  //     })
  //   )
  // );

  loadDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedTakeoffActions.takeoffContentSelected),
      filter((e) => e.catalog === Catalog.TopazHvac),
      switchMap((action) => {
        return this.hvacRectangularProvider.getContentDetails(action.itemId)
      }),
      delay(1000),
      concatMap((details) => [
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: Catalog.TopazHvac,
            description: details.itemDescription,
            itemId: details.itemId,
            itemType: details.itemType,
            manufacturer: details.manufacturerName,
          },
        }),
        //SharedTakeoffActions.takeoffLaborLoaded({ labor: details.laborHours, laborQuantity: details.laborQuantity }),
        //SharedTakeoffActions.takeoffPriceLoaded({ price: details.unitPrice, priceQuantity: details.priceQuantity }),
        HvacTakeoffActions.takeoffDetailsLoaded({
          details: {
            // templateName: 'MEP.Ventilation.RectangularElbowRT_RH',
            // itemShape: 'Rectangular',
          } as HvacTakeoffDetail,
        }),
      ])
    )
  );

  constructor(
    private actions$: Actions,
    private hvacRectangularProvider: DiscoveryHvacRectangularProvider,
    private hvacRoundProvider: DiscoveryHvacRoundProvider
  ) {}
}
