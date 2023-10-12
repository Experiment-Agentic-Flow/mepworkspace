import { Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, debounceTime, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemAction from './assembly-items/assembly-items.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import { AssemblyTakeoffAction } from '../..';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(
    private actions$: Actions,
    private stateService: AssemblyTakeoffDataAccessStateServiceInterface,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService,
    private estimateItemService: EstimateLineItemService,
    private store: Store
  ) {}

  takeoffLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      withLatestFrom(this.stateService.assembliesContentProviders$),
      switchMap(([action, providers]) =>
        providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((assemblyContent) => {
              return AssemblyAction.assemblyLoaded({ assembly: this.assemblyMapperService.mapContentItemToAssembly(assemblyContent) });
            }),
            catchError((error) => {
              return of(CoreTakeoffAction.contentLoadingFailure({ error }));
            })
          )
      )
    )
  );

  loadAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyItemAction.assemblyLibraryItemAdded, AssemblyItemAction.assemblyFavoriteItemAdded),
      withLatestFrom(this.stateService.libraryContentProviders$),
      switchMap(([action, providers]) =>
        providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((itemContent) => {
              return AssemblyItemAction.assemblyItemDetailsLoaded({ item: this.assemblyMapperService.mapContentItemToAssemblyItem(itemContent) });
            }),
            catchError((error) => {
              return of(CoreTakeoffAction.contentLoadingFailure({ error }));
            })
          )
      )
    )
  );

  coreTakeoffDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblyLoaded),
      map((action) =>
        CoreTakeoffAction.detailsLoaded({
          details: {
            catalog: action.assembly.catalog,
            description: action.assembly.description,
            itemId: action.assembly.itemId,
            measureType: action.assembly.measureType
          },
        })
      )
    )
  );

  private mapEstimateLineItemToAssembly(item: EstimateLineItem): Assembly {
    return {
      assemblyType: item.assemblyType,
      catalog: item.catalog,
      description: item.itemDescription,
      itemId: item.itemId,
      items: [],
      measureType: item.measureType,
    }
  }
  
  private mapEstimateLineItemToAssemblyItem(item: EstimateLineItem): AssemblyItem {
    return {
      catalog: item.catalog,
      catalogNumber: item.catalogNumber,
      frequency: item.assemblyItemFrequency,
      frequencyManuallyChanged: false, //???
      itemDescription: item.itemDescription,
      itemId: item.itemId, //??? id or itemId
      itemType: item.itemType,
      laborHours: item.laborTotal,
      laborQuantity: item.laborQuantity,
      manufacturer: item.manufacturer,
      material: item.material,
      measureType: item.measureType,
      priceQuantity: item.priceQuantity,
      quantity: item.quantity, //??? quantity or totalQuantity
      quantityManuallyChanged: false, //???
      size: item.sizeString,
      totalQuantity: item.quantity, //??? quantity or totalQuantity
      unitPrice: item.unitPrice,
    }
  }

  private mapEstimateLineItemsToAssemblyContentItems(content: EstimateLineItem[]): AssemblyItem[] {
    const assemblyItems: AssemblyItem[] = content.map((item) => {
      return this.mapEstimateLineItemToAssemblyItem(item);
    });
  
    return assemblyItems;
  }

  loadAssemblyForEdit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblySelectedForEdit), 
      concatMap((action) =>
        this.estimateItemService.getAssemblyContents(action.assembly.estimateId, action.assembly.id).pipe(
          map((content) => {
            const assemblyContent = this.mapEstimateLineItemToAssembly(action.assembly);
            assemblyContent.items = this.mapEstimateLineItemsToAssemblyContentItems(content);
            return AssemblyAction.assemblyLoaded({ assembly: assemblyContent });
          }),
          catchError((error) => {
            return of(CoreTakeoffAction.contentLoadingFailure({ error }));
          })
        )
      )
    )
  );

  assemblyLoadedForEdit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblySelectedForEdit), 
      map((action) => CoreTakeoffAction.assemblyLoadedForEdit())
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.takeoffCommitted),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState), this.store.select(CoreTakeoffQuery.getTakeoff)),
      map(([_, assemblyTakeoff, coreTakeoff]) => {
        // HON-23650 - Update generate to handle an array of partial lines and move assembly mapping below to own mapper function
        const line: Partial<EstimateLineItem> = 
        {
          assemblyCount: coreTakeoff.count || undefined,
          assemblyLength: coreTakeoff.length || undefined,
          assemblyType: assemblyTakeoff.assemblyType,
          catalog: assemblyTakeoff.contentCatalog as Catalog,
          // Need to modify the orchestrator which is a down stream consumer (as part of HON-23650) to remove casting below
          children: assemblyTakeoff.assemblyItems.map(this.assemblyMapperService.mapAssemblyItemToLineItem) as EstimateLineItem[],
          isAssembly: true
        };
        
        return TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: line });
      })
    )
  );

  calculateAssemblyPriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AssemblyAction.assemblyCountChanged,
        AssemblyAction.assemblyLengthChanged,
        AssemblyItemAction.assemblyItemHowManyChanged,
        AssemblyItemAction.assemblyItemHowOftenChanged,
        AssemblyItemAction.assemblyItemMeasureTypeChanged,
        AssemblyItemAction.assemblyItemDeleted,
        AssemblyItemAction.assemblyItemDetailsLoaded,
        AssemblyItemAction.assemblyCustomItemAdded,
        AssemblyItemAction.assemblyFavoriteItemAdded,
        AssemblyItemAction.assemblyLibraryItemAdded,
      ),
      withLatestFrom(
        this.store.select(AssemblyTakeoffQuery.getAssemblyCount),
        this.store.select(AssemblyTakeoffQuery.getAssemblyLength),
        this.store.select(AssemblyTakeoffQuery.getAssemblyItems)
      ),
      debounceTime(100), // Length/count can both be updated simultaneously for length/count assemblies. We only want to make one request if possible
      switchMap(([_, count, length, items]) => {
        return this.assemblyTakeoffService.calculateLengthCountAssemblyPriceLabor(length, count, items).pipe(
          map((response) =>
            CoreTakeoffAction.priceAndLaborCalculated({
              price: response.unitPrice,
              priceQuantity: 1,
              priceTotal: response.totalPrice,
              labor: response.unitLabor,
              laborQuantity: 1,
              laborTotal: response.totalLabor,
            })
          ),
          catchError(() => {
            return of(CoreTakeoffAction.priceAndLaborCalculatedFailure());
          })
        );
      })
    )
  );
}
