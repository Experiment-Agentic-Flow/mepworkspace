import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, switchMap, withLatestFrom } from 'rxjs/operators';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

@Injectable()
export class LibraryTakeoffEffects {
  constructor(
    private actions$: Actions,
    private stateService: LibraryTakeoffDataAccessStateService,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentSelected),
      withLatestFrom(this.stateService.contentProviders$),
      switchMap(([action, providers]) => {
        return providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId);
      }),
      map((content) => LibraryTakeoffAction.contentDetailsLoaded({ content }))
    )
  );

  availableSizes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) => {
        let mappedSizes: string[] = [];
        if (action.content.availableSizes?.length > 0) {
          mappedSizes = action.content.availableSizes.map((s) => s.size);
        } else if (!!action.content.size?.trim()) {
          mappedSizes = [action.content.size];
        }
        return LibraryTakeoffAction.availableSizesLoaded({ sizes: mappedSizes });
      })
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) =>
        SharedTakeoffActions.takeoffDetailsLoaded({
          takeoff: <ActiveTakeoff>{
            catalog: action.content.catalog,
            catalogNumber: action.content.catalogNumber,
            description: action.content.itemDescription,
            itemId: action.content.itemId,
            itemType: action.content.itemType,
            measureType: action.content.measureType,
            manufacturer: action.content.manufacturerName,
          },
        })
      )
    )
  );

  pricingDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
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
      ofType(LibraryTakeoffAction.contentDetailsLoaded),
      map((action) =>
        SharedTakeoffActions.takeoffLaborLoaded({
          labor: action.content.laborHours,
          laborUnit: action.content.laborQuantity,
        })
      )
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(LibraryTakeoffQuery.getLibraryTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          material: state.material,
          sizeString: state.itemSize,
          sizes: state.availableSizes,
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );
}
