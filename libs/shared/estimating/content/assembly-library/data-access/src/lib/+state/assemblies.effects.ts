import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  Assembly,
  AssemblyItemUi,
  AssemblyResponse,
  CreateAssemblyRequest,
  ItemSourceType,
  ItemsRequest,
  ItemsResponse,
  ReplaceAssemblyRequest,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { EMPTY, Observable, forkJoin, of } from 'rxjs';
import { catchError, concatMap, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

import { HttpErrorResponse } from '@angular/common/http';
import { DiscoveryItem } from '@hcworkspace/shared/estimating/content/topaz/model';
import { discoveryItemMapper } from '@hcworkspace/shared/estimating/content/topaz/util';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/content/item-library/api';
import { AssembliesService } from '../services/assemblies.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { AssembliesHelper } from './assemblies.helper';
import { ItemConverterFactoryService } from '../services/item-converter-factory.service';
import { AssembliesContentSearchProviders } from '../services/assemblies-content-search-providers';
import { Store } from '@ngrx/store';
import { assembliesQuery } from './assemblies.selectors';
import { AssemblyCategory, assemblyTypeStringToEnum } from '@hcworkspace/data-models/estimate-models';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';

@Injectable()
export class AssembliesEffects {
  private readonly Topaz_Query_Limit = 100;

  constructor(
    private readonly actions$: Actions,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private assembliesFacade: AssembliesFacade,
    private router: Router,
    private customAssembliesService: CustomAssembliesApi,
    private trimbleContentExplorerApi: TrimbleContentExplorerApi,
    private itemConverterFactoryService: ItemConverterFactoryService,
    private assembliesContentSearchProviders: AssembliesContentSearchProviders,
    private store: Store,
    private contentListManagementService: ContentListManagementService
  ) {}

  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      switchMap((action) =>
        this.assembliesService.getAllItems(action.selectedAssemblyId).pipe(
          map((items: AssemblyItemUi[]) => {
            return AssembliesActions.loadAssemblyItemsSuccess({
              assemblyId: action.selectedAssemblyId,
              items: items,
              assemblyCategory: action.assemblyCategory,
            });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssemblyItemsFailure({ error }));
          })
        )
      )
    )
  );

  moveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveAssembly),
      concatMap((action) => {
        return this.assembliesService
          .moveAssembly(action.assemblyId, action.lowerBoundId, action.upperBoundId, action.destinationListId)
          .pipe(
            map(() => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedSuccess')
              );
              return action.destinationListId == null
                ? AssembliesActions.moveAssemblySuccess()
                : AssembliesActions.moveAssemblyToDifferentListSuccess({ assemblyId: action.assemblyId });
            }),
            catchError(() => {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedFailure')
              );
              return of(AssembliesActions.moveAssemblyFailure());
            })
          );
      })
    )
  );

  loadAssemblyItemsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItemsSuccess),
      switchMap((action) => {
        if (action.assemblyCategory === AssemblyCategory.Designation) {
          this.router.navigate([ROUTE_PATHS.DESIGNATION_BUILDER]);
        } else {
          this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]);
        }
        return of(AssembliesActions.searchForItems({ assemblyItems: action.items }));
      })
    )
  );

  searchForItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.searchForItems),
      switchMap((action) => {
        //Prevent making a request if there are no items
        if (action.assemblyItems.length === 0) {
          return of(AssembliesActions.addAssemblyItems({ assemblyItems: [] }));
        }

        const currentTopazItems = action.assemblyItems.filter((item) => item.source === ItemSourceType.Topaz);
        const topazItemIds =
          currentTopazItems != null && currentTopazItems.length > 0
            ? currentTopazItems.map((item) => item.sourceId)
            : [];

        const currentContentListAssemblyItems = action.assemblyItems.filter(
          (item) => item.source === ItemSourceType.ContentListManager
        );
        const contentListManagerItemsIds =
          currentContentListAssemblyItems != null && currentContentListAssemblyItems.length > 0
            ? currentContentListAssemblyItems.map((item) => item.sourceId)
            : [];

        const topazComponentsRequests: Observable<DiscoveryItem[]>[] = [];
        let index = 0;

        while (index < topazItemIds.length) {
          const topazDiscoveryItems = this.customAssembliesService
            .getTopazItemsDetails(topazItemIds.slice(index, index + this.Topaz_Query_Limit))
            .pipe(
              map((items) =>
                items.map((item) => {
                  return discoveryItemMapper.mapToDiscoveryItem(item, LaborUnits.TrimbleLabor);
                })
              ),
              switchMap((items) => {
                return this.trimbleContentExplorerApi
                  .updateDiscoveryItemsWithCustomProperties(items, LaborUnits.TrimbleLabor)
                  .then((result) => {
                    return result;
                  });
              })
            );

          topazComponentsRequests.push(topazDiscoveryItems);
          index += this.Topaz_Query_Limit;
        }

        const contentItemResponse = this.customAssembliesService
          .getContentListItemsDetails(contentListManagerItemsIds)
          .pipe(
            map((updatedContentListItems) => {
              if (updatedContentListItems.length === 0) {
                return [];
              }
              return AssembliesHelper.updateContentListAssemblyItems(
                updatedContentListItems,
                currentContentListAssemblyItems
              );
            })
          );

        const topazResponse =
          topazComponentsRequests == null || topazComponentsRequests.length === 0
            ? of([])
            : forkJoin(topazComponentsRequests).pipe(
                map((updatedTopazItems) => {
                  return AssembliesHelper.updateTopazAssemblyItems(updatedTopazItems, currentTopazItems);
                })
              );

        return forkJoin([topazResponse, contentItemResponse]).pipe(
          map((result) => {
            return AssembliesActions.addAssemblyItems({ assemblyItems: [...result[0], ...result[1]] });
          }),
          catchError((error) => {
            if (error?.message) {
              this.toastService.error(error.message);
            }
            return of(AssembliesActions.searchForItemsFailure({ error }));
          })
        );
      })
    )
  );

  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      withLatestFrom(this.store.select(assembliesQuery.getIsOrderedContentShown)),
      switchMap(([action, isOrderedContentShown]) => {
        const orderBy = isOrderedContentShown ? 'orderKey' : null;
        return this.assembliesService.getAllAssemblies(action.listId, orderBy).pipe(
          map((assembliesResponse: AssemblyResponse[]) => {
            const assemblies = assembliesResponse.map((assemblyResponse) => {
              const assembly: Assembly = {
                id: assemblyResponse.id,
                key: assemblyResponse.key,
                description: assemblyResponse.description,
                created: new Date(assemblyResponse.created),
                modified: new Date(assemblyResponse.modified),
                assemblyType: assemblyTypeStringToEnum(assemblyResponse.assemblyType),
                category: assemblyResponse.assemblyCategory,
              };
              return assembly;
            });
            return AssembliesActions.loadAssembliesSuccess({ assemblies });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssembliesFailure({ error }));
          })
        );
      })
    )
  );

  createAssembly$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssembly),
        tap((action) => {
          if (action.assemblyCategory === AssemblyCategory.Designation) {
            this.router.navigate([ROUTE_PATHS.DESIGNATION_BUILDER]);
          } else {
            this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]);
          }
        })
      ),
    { dispatch: false }
  );

  saveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssembly),
      withLatestFrom(
        this.assembliesFacade.selectedList$,
        this.assembliesFacade.selectedAssembly$,
        this.assembliesFacade.trackingAssemblyItems$
      ),
      switchMap(([action, selectedList, selectedAssembly, trackingAssemblyItems]) => {
        let itemRequests = AssembliesHelper.computeItemRequests(action.assemblyItems, trackingAssemblyItems);
        let itemsRequest: ItemsRequest = {
          assemblyId: selectedAssembly.id,
          items: itemRequests,
          assemblyCategory: action.assemblyCategory,
        };

        const replaceAssemblyRequest: ReplaceAssemblyRequest = {
          description: action.name,
          listId: selectedList.id,
          assemblyType: action.assemblyType,
        };

        //No item changes -> edit only assembly
        if (itemRequests.length === 0) {
          return of(
            AssembliesActions.saveAssemblyEditAssembly({
              replaceAssemblyRequest: replaceAssemblyRequest,
              assemblyCategory: action.assemblyCategory,
            })
          );
        }

        return forkJoin([
          // Add error handling in order to prevent unsubscribing from the forkJoin
          this.assembliesService.saveAssemblyItems(itemsRequest).pipe(
            catchError((error) => {
              return of(error);
            })
          ),
          this.assembliesService.editAssembly(selectedAssembly.id, replaceAssemblyRequest).pipe(
            catchError((error) => {
              return of(error);
            })
          ),
        ]).pipe(
          switchMap(([saveItemsResponse, editAssemblyResponse]) => {
            if (saveItemsResponse instanceof HttpErrorResponse && editAssemblyResponse instanceof HttpErrorResponse) {
              this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
              // Directly return failure as both requests failed
              const error = new Error(saveItemsResponse.toString() + editAssemblyResponse.toString());
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            }

            if (editAssemblyResponse instanceof HttpErrorResponse) {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssemblyEditAssembly')
              );
              return of(AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure(saveItemsResponse));
            } else if (saveItemsResponse instanceof HttpErrorResponse) {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssemblyItems')
              );
              const assembly: Assembly = {
                id: selectedAssembly.id,
                description: replaceAssemblyRequest.description,
                created: new Date(editAssemblyResponse.created),
                modified: new Date(editAssemblyResponse.modified),
                category: editAssemblyResponse.assemblyCategory,
              };
              return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({ assembly: assembly }));
            }

            action.assemblyCategory === AssemblyCategory.Designation
              ? this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                )
              : this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );

            const assembly: Assembly = {
              id: selectedAssembly.id,
              description: replaceAssemblyRequest.description,
              created: new Date(editAssemblyResponse.created),
              modified: new Date(editAssemblyResponse.modified),
              assemblyType: action.assemblyType,
              category: editAssemblyResponse.assemblyCategory,
            };

            return of(
              AssembliesActions.saveAssemblySuccess({
                assembly: assembly,
                itemsResponse: saveItemsResponse as ItemsResponse,
              })
            );
          })
        );
      })
    )
  );

  saveNewAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveNewAssembly),
      withLatestFrom(this.assembliesFacade.selectedList$, this.assembliesFacade.trackingAssemblyItems$),
      switchMap(([action, selectedList, trackingAssemblyItems]) => {
        // New assembly created
        const createAssemblyRequest: CreateAssemblyRequest = {
          description: action.name,
          assemblyCategory: action.assemblyCategory,
          listId: selectedList.id,
          assemblyId: null,
          assemblyType: action.assemblyType,
        };
        return this.assembliesService.createAssembly(createAssemblyRequest).pipe(
          switchMap((createAssemblyResponse) => {
            const assembly: Assembly = {
              id: createAssemblyResponse.assemblyId,
              description: createAssemblyRequest.description,
              created: new Date(createAssemblyResponse.created),
              modified: new Date(createAssemblyResponse.modified),
              category: createAssemblyRequest.assemblyCategory,
              assemblyType: createAssemblyRequest.assemblyType,
            };

            let itemRequests = AssembliesHelper.computeItemRequests(action.assemblyItems, trackingAssemblyItems);
            let itemsRequest: ItemsRequest = {
              assemblyId: assembly.id,
              items: itemRequests,
              assemblyCategory: action.assemblyCategory,
            };

            return this.assembliesService.saveAssemblyItems(itemsRequest).pipe(
              switchMap((saveItemsResponse) => {
                action.assemblyCategory === AssemblyCategory.Designation
                  ? this.toastService.success(
                      this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                    )
                  : this.toastService.success(
                      this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                    );
                return of(
                  AssembliesActions.saveAssemblySuccess({ assembly: assembly, itemsResponse: saveItemsResponse })
                );
              }),
              catchError(() => {
                this.toastService.error(
                  this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
                );
                return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({ assembly }));
              })
            );
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
            return of(AssembliesActions.saveAssemblyFailure({ error }));
          })
        );
      })
    )
  );

  saveAssemblyEditAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssemblyEditAssembly),
      withLatestFrom(this.assembliesFacade.selectedAssembly$),
      switchMap(([action, selectedAssembly]) => {
        return this.assembliesService.editAssembly(selectedAssembly.id, action.replaceAssemblyRequest).pipe(
          switchMap((editAssemblyResponse) => {
            action.assemblyCategory === AssemblyCategory.Designation
              ? this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                )
              : this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );
            const assembly: Assembly = {
              id: selectedAssembly.id,
              description: action.replaceAssemblyRequest.description,
              created: new Date(editAssemblyResponse.created),
              modified: new Date(editAssemblyResponse.modified),
              category: selectedAssembly.category,
            };
            return of(AssembliesActions.saveAssemblyEditAssemblySucces({ assembly: assembly }));
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
            return of(AssembliesActions.saveAssemblyFailure({ error }));
          })
        );
      })
    )
  );

  deleteAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssembly),
      switchMap((action) => {
        const deleteAssemblyId = action.assemblyId;
        return this.assembliesService.deleteAssembly(deleteAssemblyId).pipe(
          map(() => {
            action.assemblyCategory === AssemblyCategory.Designation
              ? this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successDeleteDesignation')
                )
              : this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
            return AssembliesActions.deleteAssemblySuccess({ assemblyId: deleteAssemblyId });
          }),
          catchError(() => {
            action.assemblyCategory === AssemblyCategory.Designation
              ? this.toastService.error(
                  this.translocoService.translate('assemblies.assembliesGrid.failureDeleteDesignation')
                )
              : this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
            return of(AssembliesActions.deleteAssemblyFailure());
          })
        );
      })
    )
  );

  addSearchItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addSearchItem),
      map((action) => {
        const assemblyItem = this.itemConverterFactoryService.convertItem(action.item.providerKey, action.item);
        action.assemblyCategory === AssemblyCategory.Designation
          ? this.toastService.success(
              this.translocoService.translate('assemblies.assembliesContentSearch.successDesignationAddItem')
            )
          : this.toastService.success(
              this.translocoService.translate('assemblies.assembliesContentSearch.successAddItem')
            );
        return AssembliesActions.addSearchItemSuccess({ assemblyItem });
      })
    )
  );

  addSearchedAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addSearchedAssemblyItems),
      withLatestFrom(this.assembliesContentSearchProviders.assembliesContentProviders$),
      switchMap(([action, providers]) =>
        providers
          .find((p) => p.providerKey === action.item.providerKey)
          .getContentDetails(action.item.data[0].id)
          .pipe(
            map((assemblyContent) => {
              const mappedAssemblyItems = assemblyContent.children.map((child) => {
                const assemblyItem = this.itemConverterFactoryService.convertItem(action.item.providerKey, child);
                return assemblyItem;
              });

              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesContentSearch.successAddAssemblyItems')
              );
              return AssembliesActions.addSearchedAssemblyItemsSuccess({ assemblyItems: mappedAssemblyItems });
            }),
            catchError((error) => {
              return of(AssembliesActions.searchForItemsFailure({ error }));
            })
          )
      )
    )
  );

  deleteAssemblyItem$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.deleteAssemblyItem),
        tap((action) => {
          action.assemblyCategory === AssemblyCategory.Designation
            ? this.toastService.success(
                this.translocoService.translate('assemblies.assemblyDetailsGrid.successDesignationDeleteItem')
              )
            : this.toastService.success(
                this.translocoService.translate('assemblies.assemblyDetailsGrid.successDeleteItem')
              );
        })
      ),
    { dispatch: false }
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.duplicateAssembly),
      concatMap((action) => {
        if (!action.createAssemblyRequest.assemblyId) {
          // No source assembly id is specified
          this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate'));
          return of(AssembliesActions.duplicateAssemblyFailure());
        }
        return this.assembliesService.createAssembly(action.createAssemblyRequest).pipe(
          map((createAssemblyResponse) => {
            const assembly: Assembly = {
              id: createAssemblyResponse.assemblyId,
              description: action.createAssemblyRequest.description,
              created: new Date(createAssemblyResponse.created),
              modified: new Date(createAssemblyResponse.modified),
              category: action.createAssemblyRequest.assemblyCategory,
              assemblyType: action.createAssemblyRequest.assemblyType,
            };
            return AssembliesActions.duplicateAssemblySuccess({ assembly });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate'));
            return of(AssembliesActions.duplicateAssemblyFailure());
          })
        );
      })
    )
  );

  selectedAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.selectAssembly),
      switchMap((action) => {
        if (action.assembly && action.assembly.category === AssemblyCategory.Designation) {
          return this.assembliesService.isDesignationInUse(action.assembly.id).pipe(
            map((inUse: boolean) => {
              return AssembliesActions.isDesignationInUseSuccess({ inUse });
            })
          );
        }
        return EMPTY;
      })
    )
  );

  loadDesignations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadDesignations),
      withLatestFrom(this.store.select(assembliesQuery.getIsOrderedContentShown)),
      switchMap(([action, isOrderedContentShown]) => {
        const orderBy = isOrderedContentShown ? 'orderKey' : null;

        return this.contentListManagementService.getDescendantsListIds(action.listId).pipe(
          switchMap((descendantIds) =>
            this.assembliesService.getDesignations(action.listId, descendantIds, orderBy)
          ),
          map((response) => {
            const designations = response?.designations ?? [];
            const assemblies = designations.map((designation) => ({
              id: designation.id,
              key: designation.key,
              description: designation.description,
              created: new Date(designation.created),
              modified: new Date(designation.modified),
              assemblyType: assemblyTypeStringToEnum(designation.assemblyType),
              category: designation.assemblyCategory,
            } as Assembly));

            return AssembliesActions.loadDesignationsSuccess({
              assemblies,
              selectedListInUse: response.selectedListInUse,
            });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadDesignationsFailure({ error }));
          })
        );
      })
    )
  );
}
