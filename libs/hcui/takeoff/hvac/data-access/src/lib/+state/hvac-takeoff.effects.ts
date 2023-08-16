import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { Store } from '@ngrx/store';
import * as HvacTakeoffQuery from './hvac-takeoff.selectors';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import * as PriceAndLaborTotals from '@hcworkspace/hcui/takeoff/shared/util';
import { HvacTakeoffDataAccessStateService } from '../application-services/state.service';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class HvacTakeoffEffects {
  constructor(
    private stateService: HvacTakeoffDataAccessStateService,
    private actions$: Actions,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId}))
    )
  );

  loadContent$ = createEffect(() =>
  this.actions$.pipe(
    ofType(HvacTakeoffAction.contentSelected),
    withLatestFrom(this.stateService.contentProviders$),
    switchMap(([action, providers]) => {
      return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
    }),
    map((content) => HvacTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(HvacTakeoffQuery.getHvacTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          catalog: Catalog.Custom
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

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(HvacTakeoffAction.contentDetailsLoaded),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          details: {
            catalog: action.content.catalog,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            measureType: action.content.measureType,
          },
        })
      )
    )
  );

}
