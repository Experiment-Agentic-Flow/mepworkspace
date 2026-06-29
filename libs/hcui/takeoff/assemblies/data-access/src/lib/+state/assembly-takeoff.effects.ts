import { inject, Injectable } from '@angular/core';
import { AssemblyCategory, AssemblyType, Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { CoreTakeoffAction, CoreTakeoffQuery } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { EMPTY, forkJoin, Observable, of, throwError } from 'rxjs';
import { catchError, concatMap, debounceTime, filter, map, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import * as AssemblyTakeoffAction from '../../lib/+state/shared/assembly-takeoff.actions';
import { AssembliesContentProviderFactory } from '../services/assemblies-content-provider-factory';
import { AssemblyTakeoffService } from '../services/assembly-takeoff.service';
import * as AssemblyItemAction from './assembly-items/assembly-items.actions';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';
import * as AssemblyAction from './assembly/assembly.actions';
import * as SharedAssemblyTakeoffAction from './shared/assembly-takeoff.actions';
import {
  SpecializedCategory,
  SpecializedStageItem,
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
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { WORKBENCH_ASSEMBLIES_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/model';
import { AutocountApi, AutocountEvents  } from '@hcworkspace/shared/estimating/autocount/api';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { AssemblyFacade } from './assembly/assembly.facade';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { TakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable()
export class AssemblyTakeoffEffects {
  private wsbUpdateGenerator = inject(WbsUpdateGeneratorService);
  private autocountApi = inject(AutocountApi);
  private sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);

  constructor(
    private estimatesApi: EstimatesApi,
    private actions$: Actions,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private assemblyMapperService: AssemblyMapperService,
    private assemblyContentProviderFactory: AssembliesContentProviderFactory,
    private store: Store,
    private wbsApi: HcuiWbsApi,
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private takeoffOrchestratorApi: TakeoffOrchestratorApi,
    private assemblyFacade: AssemblyFacade,
    private coreTakeoffApi: CoreTakeoffApi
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

  designationDrawAndCommit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AutocountEvents.designationDrawAndCommit),
      switchMap(({ resultsToDraw, itemId, name }) => {
        const annotationGroups = this.sharedGraphicalTakeoffApi.drawSearchResults(resultsToDraw);
       
        this.takeoffOrchestratorApi.setTakeoffAnnotationGroups(annotationGroups as TakeoffAnnotationGroup[]);
        this.assemblyFacade.assemblySelectedForTakeoff(WORKBENCH_ASSEMBLIES_PROVIDER_KEY, itemId,name,AssemblyCategory.Designation);

        return this.actions$.pipe(
            ofType(AssemblyAction.assemblyLoaded),
            take(1),
            map(() => {
              this.coreTakeoffApi.updateTakeoffCount(resultsToDraw.matches.length);
              return AssemblyAction.takeoffCommitted();
            })
          );
      })
    )
  );

  designationCommitCompleted$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AutocountEvents.designationDrawAndCommit),
        switchMap(() =>
          this.actions$.pipe(
            ofType(CoreTakeoffAction.takeoffCommitSuccess),
            take(1),
            tap(() => this.autocountApi.notifyDesignationCommitCompleted())
          )
        )
      ),
    { dispatch: false }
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

  requestSpecializedStageItemsFromBaseAssemblySelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.assemblySelected),
      filter((action) => action.assemblyCategory === AssemblyCategory.SpecializedBase),
      filter((action) => !!action.listId),
      map((action) =>
        AssemblyAction.specializedStageItemsRequested({
          id: action.listId!,
          listId: undefined,
          append: false,
        })
      )
    )
  );

  requestSpecializedStageItemsFromStageItemsSelection$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.specializedStageItemSelected),
      filter((action) => action.item.contentType === SpecializedItemContentType.List),
      map((action) =>
        AssemblyAction.specializedStageItemsRequested({
          id: action.item.id,
          listId: action.item.id,
          append: true,
        })
      )
    )
  );

  loadSpecializedStageItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.specializedStageItemsRequested),
      withLatestFrom(this.store.select(AssemblyTakeoffQuery.getSpecializedItems)),
      switchMap(([action, specializedItems]) => {
        const cachedLists =
          action.append && action.listId
            ? specializedItems.filter((item: SpecializedStageItem) => item.listId === action.listId)
            : [];

        if (cachedLists.length > 0) {
          return of(
            AssemblyAction.specializedStageItemsLoaded({
              items: cachedLists,
              listId: action.listId,
              append: true,
            })
          );
        }

        return this.loadSpecializedContent(action.id, action.append ? action.listId : undefined);
      })
    )
  );

  loadSpecializedStageItemDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssemblyAction.specializedStageItemSelected),
      filter((action) => action.item.contentType !== SpecializedItemContentType.List),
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
            if (this.isSpecializedAssemblyCategory(assemblyCategory)) {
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
            if (this.isSpecializedAssemblyCategory(assemblyCategory)) {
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
        this.assemblyTakeoffService.getAssembly(action.assembly.estimateId, action.assembly.id).pipe(
          map((assemblyView) => {
            const assembly = this.assemblyMapperService.mapAssemblyViewToAssembly(assemblyView);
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
        AssemblyAction.numberOfRunsChanged,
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
          this.isSpecializedAssemblyCategory(state.assemblyCategory) &&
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

  private isSpecializedAssemblyCategory(assemblyCategory: AssemblyCategory): boolean {
    return (
      assemblyCategory === AssemblyCategory.SpecializedAccessories ||
      assemblyCategory === AssemblyCategory.SpecializedWiring
    );
  }

  private loadSpecializedContent(
    id: string,
    listId?: string
  ): Observable<
    | ReturnType<typeof AssemblyAction.specializedStageItemsLoaded>
    | ReturnType<typeof AssemblyAction.specializedStageItemsLoadFailure>
  > {
    const isChildList = !!listId;

    return forkJoin({
      listItems: this.specializedStageService.getListItems(id),
      assemblies: this.specializedStageService.getSeededAssemblies(id, 1, 100),
      lists: this.specializedStageService.getHotlists(listId),
    }).pipe(
      map(({ listItems, assemblies, lists }) => {
        const itemCategory = isChildList ? AssemblyCategory.SpecializedWiring : AssemblyCategory.SpecializedAccessories;

        const categorizedItems: SpecializedStageItem[] = listItems
          .filter((item) => item.itemProps?.itemCategory === itemCategory)
          .map((item) => this.assemblyMapperService.mapContentListItemToSpecializedStageItem(item, listId));

        const categorizedAssemblies: SpecializedStageItem[] = assemblies.items
          .filter((assembly) => assembly.assemblyCategory === itemCategory)
          .map((assembly) =>
            this.assemblyMapperService.mapLengthCountAssemblyDetailToSpecializedStageAssembly(assembly, listId)
          );

        const listNodes: SpecializedStageItem[] = lists.map((list) =>
          this.assemblyMapperService.mapContentListToSpecializedStageList(list, listId)
        );

        return AssemblyAction.specializedStageItemsLoaded({
          items: [...categorizedItems, ...categorizedAssemblies, ...listNodes],
          listId: listId,
          append: isChildList,
        });
      }),
      catchError(() => of(AssemblyAction.specializedStageItemsLoadFailure()))
    );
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