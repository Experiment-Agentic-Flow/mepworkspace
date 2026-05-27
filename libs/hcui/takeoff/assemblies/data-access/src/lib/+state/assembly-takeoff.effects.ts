import { inject, Injectable } from '@angular/core';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ContentProvider,
} from '@hcworkspace/data-models/estimate-models';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { forkJoin, Observable, of, throwError } from 'rxjs';
import { catchError, concatMap, debounceTime, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as AssemblyTakeoffAction from '../../lib/+state/shared/assembly-takeoff.actions';
import { AssembliesContentProviderFactory } from '../services/assemblies-content-provider-factory';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemAction from './assembly-items/assembly-items.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import {
  SpecializedCategory,
  SpecializedItemContentType,
  UpdateAssemblyLineItemRequest,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsUpdateGeneratorService } from '@hcworkspace/hcui/takeoff/shared/util';
import { TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { AssemblyTakeoffState } from './assembly-takeoff.reducer';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { SpecializedStageService } from '../services/specialized-stage.service';
import {
  TrimbleLibraryContentProvider,
  TrimbleLibrarySeededWorkbenchAssembliesContentProvider,
} from '@hcworkspace/hcui/content-providers/feature';

@Injectable()
export class AssemblyTakeoffEffects {
  private wsbUpdateGenerator = inject(WbsUpdateGeneratorService);

  constructor(
    private estimatesApi: EstimatesApi,
    private actions$: Actions,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService,
    private assemblyContentProviderFactory: AssembliesContentProviderFactory,
    private store: Store,
    private wbsApi: HcuiWbsApi,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  private specializedStageService = inject(SpecializedStageService);
  private trimbleLibraryContentProvider = inject(TrimbleLibraryContentProvider);
  private seededWorkbenchAssembliesProvider = inject(TrimbleLibrarySeededWorkbenchAssembliesContentProvider);

  takeoffLoading$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      map((action) =>
        CoreTakeoffAction.contentLoading({
          catalog: action.catalog,
          itemId: action.itemId,
          isTwoStageCommit:
            'assemblyCategory' in action && action.assemblyCategory === AssemblyCategory.SpecializedBase,
        })
      )
    )
  );

  loadAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected, SharedAssemblyTakeoffAction.takeoffAssembly),
      withLatestFrom(this.assemblyContentProviderFactory.assembliesContentProviders$),
      switchMap(([action, providers]) =>
        this.findProvider(providers, action.catalog).pipe(
          switchMap((provider) => provider.getContentDetails(action.itemId)),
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

  loadSpecializedStageItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected),
      filter((action) => action.assemblyCategory === AssemblyCategory.SpecializedBase),
      filter((action) => !!action.listId),
      switchMap((action) =>
        forkJoin({
          listItems: this.specializedStageService.getListItems(action.listId!),
          assemblies: this.specializedStageService.getSeededAssemblies(action.listId!, 1, 100),
        }).pipe(
          map(({ listItems, assemblies }) => {
            const contentListItems = listItems.map((item) => ({
              id: item.id,
              contentType: SpecializedItemContentType.Item,
              description: item.description,
              category: item.itemProps.itemCategory as SpecializedCategory,
              itemId: item.sourceIdentifier,
            }));

            const itemsFromAssemblies = assemblies.items
              .filter((assembly) => assembly.assemblyCategory !== AssemblyCategory.SpecializedBase)
              .map((assembly) => ({
                id: assembly.assemblyId,
                contentType: SpecializedItemContentType.Assembly,
                description: assembly.name,
                category: assembly.assemblyCategory as SpecializedCategory,
              }));

            return AssemblyAction.specializedStageItemsLoaded({
              items: [...contentListItems, ...itemsFromAssemblies],
            });
          }),
          catchError(() => of(AssemblyAction.specializedStageItemsLoadFailure()))
        )
      )
    )
  );

  loadSpecializedStageItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.specializedStageItemSelected),
      switchMap((action) => {
        const isItem = action.item.contentType === SpecializedItemContentType.Item;
        const provider = isItem ? this.trimbleLibraryContentProvider : this.seededWorkbenchAssembliesProvider;
        const contentId = isItem ? action.item.itemId! : action.item.id;

        return provider.getContentDetails(contentId).pipe(
          map((contentItem) => {
            let items =
              action.item.contentType === SpecializedItemContentType.Assembly
                ? contentItem.children!.map((child) => this.assemblyMapperService.mapContentItemToAssemblyItem(child))
                : [this.assemblyMapperService.mapContentItemToAssemblyItem(contentItem)];

            return AssemblyAction.specializedStageItemDetailsLoaded({ items });
          }),
          catchError(() => of(AssemblyAction.specializedStageItemDetailsLoadFailure()))
        );
      })
    )
  );

  loadAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyItemAction.assemblyLibraryItemAdded, AssemblyItemAction.assemblyFavoriteItemAdded),
      withLatestFrom(
        this.assemblyContentProviderFactory.libraryContentProviders$,
        this.store.select(AssemblyTakeoffQuery.getAssemblyCategory)
      ),
      switchMap(([action, providers, assemblyCategory]) =>
        this.findProvider(providers, action.catalog).pipe(
          switchMap((provider) => provider.getContentDetails(action.itemId)),
          map((itemContent) => {
            const items = [this.assemblyMapperService.mapContentItemToAssemblyItem(itemContent)];
            if (
              assemblyCategory === AssemblyCategory.SpecializedAccessories ||
              assemblyCategory === AssemblyCategory.SpecializedWiring
            ) {
              return AssemblyItemAction.addedStageItemDetailsLoaded({ items });
            }
            return AssemblyItemAction.addedAssemblyItemDetailsLoaded({ item: items });
          }),
          catchError((error) => of(CoreTakeoffAction.contentLoadingFailure({ error })))
        )
      )
    )
  );

  loadAddedAssemblyComponents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyItemAction.assemblyAdded),
      withLatestFrom(
        this.assemblyContentProviderFactory.assembliesContentProviders$,
        this.store.select(AssemblyTakeoffQuery.getAssemblyCategory)
      ),
      switchMap(([action, providers, assemblyCategory]) =>
        this.findProvider(providers, action.catalog).pipe(
          switchMap((provider) => provider.getContentDetails(action.itemId)),
          map((itemContent) => {
            // If an assembly item is added during specialized takeoff, only its children should be added as components.
            // All assemblies will have at least one children. if not then the assembly is not proper and should fail to load which will be handled by the catchError below
            const items = itemContent.children!.map((child) =>
              this.assemblyMapperService.mapContentItemToAssemblyItem(child)
            );
            if (
              assemblyCategory === AssemblyCategory.SpecializedAccessories ||
              assemblyCategory === AssemblyCategory.SpecializedWiring
            ) {
              return AssemblyItemAction.addedStageItemDetailsLoaded({ items });
            }
            return AssemblyItemAction.addedAssemblyItemDetailsLoaded({ item: items });
          }),
          catchError((error) => of(CoreTakeoffAction.contentLoadingFailure({ error })))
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
          itemDescription: assemblyTakeoff.key
            ? `${assemblyTakeoff.key} - ${coreTakeoff.description}`
            : coreTakeoff.description,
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

  updateAssemblyTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.takeoffEdited),
      withLatestFrom(
        this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState),
        this.store.select(CoreTakeoffQuery.getTakeoff)
      ),
      switchMap(([_, assemblyTakeoff, coreTakeoff]) => {
        const updateRequest = this.buildUpdateTakeoffRequest(assemblyTakeoff, coreTakeoff);
        return this.assemblyTakeoffService.updateAssemblyTakeoff(updateRequest).pipe(
          tap(() => {
            this.toastService.success(
              this.translocoService.translate('assembliesTakeoffDataAccess.editAssembly.success')
            );
          }),
          map((response: { id: string }) => {
            return CoreTakeoffAction.takeoffEditSuccess({
              id: response.id,
              description: coreTakeoff.description,
            });
          }),
          catchError((error) => {
            if (error.status !== 409) {
              this.toastService.error(
                this.translocoService.translate('assembliesTakeoffDataAccess.editAssembly.failure')
              );
            }
            return of(CoreTakeoffAction.takeoffEditFailure());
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
        AssemblyAction.assemblyParallelRunsChanged,
        AssemblyAction.assemblyLoaded,
        AssemblyAction.stageCountChanged,
        AssemblyAction.stageLengthChanged,
        AssemblyAction.stageRunsToFillChanged,
        AssemblyAction.specializedStageItemDetailsLoaded,
        AssemblyItemAction.addedStageItemDetailsLoaded,
        AssemblyItemAction.assemblyItemHowManyChanged,
        AssemblyItemAction.assemblyItemHowOftenChanged,
        AssemblyItemAction.assemblyItemMeasureTypeChanged,
        AssemblyItemAction.assemblyItemCalculationBaseChanged,
        AssemblyItemAction.assemblyItemDeleted,
        AssemblyItemAction.addedAssemblyItemDetailsLoaded,
        AssemblyItemAction.assemblyCustomItemAdded,
        AssemblyItemAction.assemblyFavoriteItemAdded,
        AssemblyItemAction.assemblyLibraryItemAdded
      ),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      filter(([action, state]) => {
        //Skip assembly count/length changes when in stage context (prevents stale core measure values overwriting stage inputs)
        if (
          (state.assemblyCategory === AssemblyCategory.SpecializedAccessories ||
            state.assemblyCategory === AssemblyCategory.SpecializedWiring) &&
          (action.type === AssemblyAction.assemblyCountChanged.type ||
            action.type === AssemblyAction.assemblyLengthChanged.type)
        ) {
          return false;
        }
        return true;
      }),
      debounceTime(100), // Length/count can both be updated simultaneously for length/count assemblies. We only want to make one request if possible
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getAssemblyTakeoffState)),
      filter(([_, state]) => state.assemblyItems?.length > 0 && state.assemblyCategory != AssemblyCategory.Designation),
      switchMap(([_, state]) => {
        const isStageContext = !!state.selectedStageItem || !!state.selectedStageHeaderKey;
        return this.assemblyTakeoffService
          .calculateLengthCountAssemblyPriceLabor(
            state.assemblyLength ?? 0,
            state.assemblyCount ?? 0,
            state.assemblyItems
          )
          .pipe(
            switchMap((response) => {
              const coreAction = CoreTakeoffAction.priceAndLaborCalculated({
                price: response.unitPrice,
                priceQuantity: 1,
                priceTotal: response.totalPrice,
                labor: response.unitLabor,
                laborQuantity: 1,
                laborTotal: response.totalLabor,
              });
              if (isStageContext) {
                return [
                  coreAction,
                  AssemblyAction.stagePriceAndLaborCalculated({
                    totalPrice: response.totalPrice,
                    totalLabor: response.totalLabor,
                  }),
                ];
              }
              return [coreAction];
            }),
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

  private findProvider(providers: ContentProvider[], catalog: string): Observable<ContentProvider> {
    const provider = providers.find((p) => p.providerKey === catalog);
    return provider ? of(provider) : throwError(() => new Error(`No provider found for catalog: ${catalog}`));
  }

  private buildUpdateTakeoffRequest(
    assemblyTakeoff: AssemblyTakeoffState,
    coreTakeoff: ActiveTakeoff
  ): UpdateAssemblyLineItemRequest {
    const assemblyChanges = assemblyTakeoff.assemblyChanges;

    // Component changes
    const newComponents = Object.values(assemblyChanges.newComponents).map(
      this.assemblyMapperService.mapAssemblyItemToNewAssemblyComponent
    );
    const componentUpdates = Object.values(assemblyChanges.componentUpdates);
    const deletedComponentIds = assemblyChanges.deletedComponentIds;

    // Header changes including WBS
    const currentWbsTags = this.wbsApi.selectedTags();
    const originalTagValues = this.wsbUpdateGenerator.extractWbsValues(assemblyTakeoff.originalAssembly);
    const wbsUpdates = this.wsbUpdateGenerator.generateWbsFieldUpdates(currentWbsTags, originalTagValues);
    const headerUpdate = {
      ...assemblyChanges.headerUpdates,
      wbsUpdates,
    };

    return {
      lineItemId: coreTakeoff.id,
      estimateId: this.estimatesApi.selectedEstimateId(),
      headerUpdate,
      newComponents,
      componentUpdates,
      deletedComponentIds,
    };
  }
}
