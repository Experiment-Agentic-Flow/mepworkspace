import { Injectable } from '@angular/core';
import { AssemblyCategory, AssemblyType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, debounceTime, filter, map, switchMap, withLatestFrom } from 'rxjs/operators';
import * as AssemblyTakeoffAction from '../../lib/+state/shared/assembly-takeoff.actions';
import { AssembliesContentProviderFactory } from '../services/assemblies-content-provider-factory';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemAction from './assembly-items/assembly-items.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import { AssemblyHeaderUpdate, UpdateAssemblyLineItemRequest } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsFieldUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { AssemblyTakeoffState } from './assembly-takeoff.reducer';
import { lowerFirst } from 'lodash';

@Injectable()
export class AssemblyTakeoffEffects {
  constructor(
    private estimatesApi: EstimatesApi,
    private actions$: Actions,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService,
    private assemblyContentProviderFactory: AssembliesContentProviderFactory,
    private store: Store,
    private wbsApi: HcuiWbsApi
  ) {}

  takeoffLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  recommendedAssemblyTakeoffLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly),
      map((action) => CoreTakeoffAction.contentLoading({ catalog: action.catalog, itemId: action.itemId }))
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      withLatestFrom(this.assemblyContentProviderFactory.assembliesContentProviders$),
      switchMap(([action, providers]) =>
        providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((assemblyContent) => {
              let assembly = this.assemblyMapperService.mapContentItemToAssembly(assemblyContent);
              if (action.assemblyName) assembly.description = action.assemblyName;
              return AssemblyAction.assemblyLoaded({ assembly: assembly });
            }),
            catchError((error) => {
              return of(CoreTakeoffAction.contentLoadingFailure({ error }));
            })
          )
      )
    )
  );

  loadRecommendedAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedAssemblyTakeoffAction.takeoffRecommendedAssembly),
      withLatestFrom(this.assemblyContentProviderFactory.assembliesContentProviders$),
      switchMap(([action, providers]) => {
        return providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((assemblyContent) => {
              const assembly = this.assemblyMapperService.mapContentItemToAssembly(assemblyContent);
              assembly.annotationGroupId = action.annotationGroup?.id;
              assembly.count = !!action.annotationGroup ? action.annotationGroup?.annotations?.length : undefined;
              assembly.length = undefined;
              return AssemblyAction.assemblyLoaded({ assembly: assembly });
            }),
            catchError((error) => {
              return of(CoreTakeoffAction.contentLoadingFailure({ error }));
            })
          );
      })
    )
  );

  loadAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyItemAction.assemblyLibraryItemAdded, AssemblyItemAction.assemblyFavoriteItemAdded),
      withLatestFrom(this.assemblyContentProviderFactory.libraryContentProviders$),
      switchMap(([action, providers]) =>
        providers
          .find((p) => p.providerKey === action.catalog)
          .getContentDetails(action.itemId)
          .pipe(
            map((itemContent) => {
              return AssemblyItemAction.assemblyItemDetailsLoaded({
                item: this.assemblyMapperService.mapContentItemToAssemblyItem(itemContent),
              });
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
          count: action.assembly.count,
          length: action.assembly.length,
          isLinked: !!action.assembly.annotationGroupId,
          isLengthAndCount: action.assembly.assemblyType === AssemblyType.LengthAndCount,
          details: {
            catalog: action.assembly.catalog,
            description: action.assembly.description,
            itemId: action.assembly.itemId,
            measureType: action.assembly.measureType,
            isAssembly: true,
          },
        })
      )
    )
  );

  loadAssemblyForEdit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblySelectedForEdit),
      concatMap((action) =>
        this.assemblyTakeoffService.getAssemblyContents(action.assembly.estimateId, action.assembly.id).pipe(
          map((content) => {
            const assembly = this.assemblyMapperService.mapEstimateLineItemToAssembly(action.assembly, content);
            return AssemblyAction.assemblyLoaded({ assembly: assembly });
          }),
          catchError((error) => {
            return of(CoreTakeoffAction.contentLoadingFailure({ error }));
          })
        )
      )
    )
  );

  assemblyLoadingForEdit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblySelectedForEdit),
      map((action) => CoreTakeoffAction.contentLoadingForEdit({ id: action.assembly.id }))
    )
  );

  generateLineItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.takeoffCommitted),
      withLatestFrom(
        this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState),
        this.store.select(CoreTakeoffQuery.getTakeoff)
      ),
      map(([action, assemblyTakeoff, coreTakeoff]) => {
        // HON-23650 - Update generate to handle an array of partial lines and move assembly mapping below to own mapper function
        const line: Partial<EstimateLineItem> = {
          assemblyCount: coreTakeoff.count || undefined,
          assemblyLength: coreTakeoff.length || undefined,
          assemblyType: assemblyTakeoff.assemblyType,
          assemblyCategory: assemblyTakeoff.assemblyCategory,
          catalog: assemblyTakeoff.contentCatalog
            ? (assemblyTakeoff.contentCatalog as Catalog)
            : (coreTakeoff.catalog as Catalog),
          // Need to modify the orchestrator which is a down stream consumer (as part of HON-23650) to remove casting below
          children: assemblyTakeoff.assemblyItems.map(
            this.assemblyMapperService.mapAssemblyItemToLineItem
          ) as EstimateLineItem[],
          isAssembly: true,
        };

        return TakeoffOrchestratorAction.generateLineItem({
          estimateLineItem: line,
        });
      })
    )
  );

  editAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblyTakeoffEdited),
      withLatestFrom(
        this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState),
        this.store.select(CoreTakeoffQuery.getTakeoff)
      ),
      switchMap(([_, assemblyTakeoff, coreTakeoff]) => {
        const changes = assemblyTakeoff.assemblyChanges;
        const newComponents = Object.values(changes.newAssemblyComponents);
        const updatedComponents = Object.values(changes.updatedAssemblyComponents);
        const wbsUpdates = this.generateWbsFieldUpdates(assemblyTakeoff);
        
        const updateRequest: UpdateAssemblyLineItemRequest = {
          lineItemId: coreTakeoff.id,
          estimateId: this.estimatesApi.selectedEstimateId(),
          header: { ...changes.headerChanges, wbsUpdates: wbsUpdates },
          newComponents: newComponents.map(this.assemblyMapperService.mapAssemblyItemToNewAssemblyComponent),
          updatedComponents: updatedComponents,
          deletedComponentIds: changes.deletedAssemblyComponentIds,
        };
        return this.assemblyTakeoffService.updateAssemblyLineItem(updateRequest).pipe(
          map(() => {
            return CoreTakeoffAction.takeoffEditSuccess();
          }),
          catchError((error) => {
            return of(AssemblyAction.assemblyTakeoffEditError({ error }));
          })
        );
      })
    )
  );

  pricingAndLabourDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyTakeoffAction.assemblySelectedForEdit),
      map((action) =>
        CoreTakeoffAction.priceAndLaborCalculated({
          price: action.assembly.unitPrice,
          priceQuantity: action.assembly.priceQuantity,
          priceTotal: action.assembly.priceTotal,
          labor: action.assembly.labor,
          laborQuantity: action.assembly.laborQuantity,
          laborTotal: action.assembly.laborTotal,
        })
      )
    )
  );

  calculateAssemblyPriceLabor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AssemblyAction.assemblyCountChanged,
        AssemblyAction.assemblyLengthChanged,
        AssemblyAction.assemblyLoaded,
        AssemblyItemAction.assemblyItemHowManyChanged,
        AssemblyItemAction.assemblyItemHowOftenChanged,
        AssemblyItemAction.assemblyItemMeasureTypeChanged,
        AssemblyItemAction.assemblyItemCalculationBaseChanged,
        AssemblyItemAction.assemblyItemDeleted,
        AssemblyItemAction.assemblyItemDetailsLoaded,
        AssemblyItemAction.assemblyCustomItemAdded,
        AssemblyItemAction.assemblyFavoriteItemAdded,
        AssemblyItemAction.assemblyLibraryItemAdded
      ),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      debounceTime(100), // Length/count can both be updated simultaneously for length/count assemblies. We only want to make one request if possible
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      filter(([_, state]) => state.assemblyItems?.length > 0 && state.assemblyCategory != AssemblyCategory.Designation),
      switchMap(([_, state]) => {
        return this.assemblyTakeoffService
          .calculateLengthCountAssemblyPriceLabor(state.assemblyLength, state.assemblyCount, state.assemblyItems)
          .pipe(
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

  generateNewItemId$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        AssemblyItemAction.assemblyItemHowManyChanged,
        AssemblyItemAction.assemblyItemHowOftenChanged,
        AssemblyItemAction.assemblyItemMeasureTypeChanged,
        AssemblyItemAction.assemblyItemCalculationBaseChanged,
        AssemblyItemAction.assemblyItemDeleted,
        AssemblyItemAction.assemblyCustomItemAdded,
        AssemblyItemAction.assemblyFavoriteItemAdded,
        AssemblyItemAction.assemblyLibraryItemAdded
      ),
      map((action) => CoreTakeoffAction.generateNewItemId())
    )
  );

  /**
   * Check if WBS tags have changed and generate field updates
   * This should be made into a generic function that accepts original values as an input and moved to wbs library
   */
  private generateWbsFieldUpdates(assemblyTakeoff: AssemblyTakeoffState) {
    var selectedTags = this.wbsApi.selectedTags();
    const headerWbsUpdates: Map<number, WbsFieldUpdate> = new Map<number, WbsFieldUpdate>();

    selectedTags.forEach((selectedTag) => {
      const fieldName = lowerFirst(selectedTag.treeName);
      const originalValue = assemblyTakeoff.originalAssembly[fieldName];
      const newValue = selectedTag.nodeName;
      const wbsFieldNumber = parseInt(fieldName.replace(/\D/g, ''), 10);

      // Having to determine if wbs was removed (based on presence of null Id) or modified (values differ). 
      // Ideally Wbs state would provide more context for the removed tags
      if (selectedTag.id === null) {
        headerWbsUpdates.set(wbsFieldNumber, { action: WbsUpdateAction.Clear });
      } else if (!!newValue && originalValue !== newValue) {
        headerWbsUpdates.set(wbsFieldNumber, {
          action: WbsUpdateAction.Set,
          value: newValue,
          metadata: {
            nodeId: selectedTag.id,
            forestId: selectedTag.forestId,
            treeId: selectedTag.treeId,
            categoryName: fieldName, // Needs translation
          },
        });
      }
    });
    return Object.fromEntries(headerWbsUpdates);
  }
}
