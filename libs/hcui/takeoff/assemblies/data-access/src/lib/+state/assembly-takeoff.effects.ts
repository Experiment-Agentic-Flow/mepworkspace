import { Injectable } from '@angular/core';
import * as SharedTakeoffActions from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { debounceTime, map, switchMap, withLatestFrom, catchError } from 'rxjs/operators';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(
    private actions$: Actions,
    private stateService: AssemblyTakeoffDataAccessStateServiceInterface,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private store: Store
  ) {}

  contentLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentSelected),
      map((action) => SharedTakeoffActions.takeoffContentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  //TODO: why is this effect not getting called while the similar one below for assemblyLibraryItemAdded is getting called?
  loadAssemblyFavoriteItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblyFavoriteItemAdded),
      //withLatestFrom(this.stateService.favoriteItemsContentProviders$), //this just gives us one provider with providerKey == "favorites" and its getContentDetails just returns null
      withLatestFrom(this.stateService.allContentProviders$), //this finds the item but there is an error thrown in getContentDetails: cannot read properties of null (reading 'references')
      switchMap(([action, providers]) =>
        providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId).pipe(
          map((content) => {
            return AssemblyTakeoffAction.assemblyItemDetailsLoaded({ item: content })
          }),
          catchError((error) => {
            return of(SharedTakeoffActions.takeoffContentLoadingFailure({ error }));
          })
        )
      ),
    )
  );

  loadAssemblyLibraryItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblyLibraryItemAdded),
      withLatestFrom(this.stateService.libraryContentProviders$),
      switchMap(([action, providers]) =>
        providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId).pipe(
          map((content) => {
            return AssemblyTakeoffAction.assemblyItemDetailsLoaded({ item: content })
          }),
          catchError((error) => {
            return of(SharedTakeoffActions.takeoffContentLoadingFailure({ error }));
          })
        )
      ),
    )
  );

  loadContent$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentSelected),
      withLatestFrom(this.stateService.assembliesContentProviders$),
      switchMap(([action, providers]) =>
        providers.find((p) => p.providerKey === action.catalog).getContentDetails(action.itemId).pipe(
          map((content) => {
            return AssemblyTakeoffAction.contentDetailsLoaded({ content })
          }),
          catchError((error) => {
            return of(SharedTakeoffActions.takeoffContentLoadingFailure({ error }));
          })
        )
      ),
    )
  );

  takeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentDetailsLoaded),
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

  assemblyDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.contentDetailsLoaded),
      map((action) => {
        return AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: {
            assemblyType: action.content.assemblyType,
            assemblyItems: action.content.children,
          },
        });
      })
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.takeoffCommitted),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      map(([_, state]) => {
        const line: Partial<EstimateLineItem> = {
          assemblyType: state.assemblyType,
          catalog: <Catalog>state.contentCatalog,
          isAssembly: true,
          children: <any>state.assemblyItems
        };
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );

  calculateAssemblyPriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AssemblyTakeoffAction.assemblyCountChanged,
        AssemblyTakeoffAction.assemblyLengthChanged,
        AssemblyTakeoffAction.assemblyItemHowManyChanged,
        AssemblyTakeoffAction.assemblyItemHowOftenChanged,
        AssemblyTakeoffAction.assemblyItemMeasureTypeChanged,
        AssemblyTakeoffAction.assemblyItemDeleted
      ),
      withLatestFrom(
        this.assemblyTakeoffFacade.assemblyCount$,
        this.assemblyTakeoffFacade.assemblyLength$,
        this.assemblyTakeoffFacade.assemblyItems$
      ),
      debounceTime(100), // Length/count can both be updated simultaneously for length/count assemblies. We only want to make one request if possible
      switchMap(([action, count, length, items]) => {
        return this.assemblyTakeoffService
          .calculateLengthCountAssemblyPriceLabor(length, count, items)
          .pipe(
            map((response) =>
              SharedTakeoffActions.takeoffPriceAndLaborCalculated({
                price: response.unitPrice,
                priceQuantity: 1,
                priceTotal: response.totalPrice,
                labor: response.unitLabor,
                laborQuantity: 1,
                laborTotal: response.totalLabor,
              })
            )
          );
      })
    )
  );
}
