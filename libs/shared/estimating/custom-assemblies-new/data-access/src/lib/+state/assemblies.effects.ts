import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Assembly, AssemblyItemUi, CreateAssemblyRequest, ContentList, ReplaceAssemblyRequest, AssemblyResponse, ItemRequest, ItemsRequest, ItemsResponse, OperationType, ItemSourceType } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { forkJoin, of } from 'rxjs';
import { catchError, concatMap, exhaustMap, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { AssembliesService } from '../services/assemblies.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { ContentListManagerService } from '../services/content-list-manager.service';
import { HttpErrorResponse } from '@angular/common/http';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';

//TODO - Move the helper/mapping functions and improve UTs for them
function getTopazData(item: DiscoveryItemResponse) {
  const itemSources = discoveryItemMapper.determineModelSources(item);
  const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(item);

  let labor = priceLaborDetail?.laborValues[LaborUnits.TrimbleLabor] || 0;

  const topazData = {
    sourceId: item.componentId,
    itemDescription: item.product.name,
    size: discoveryItemMapper.componentSize(item),
    price: priceLaborDetail.unitPrice ?? 0,
    labor: labor,
    priceUnit: priceLaborDetail.priceQuantity ?? 1,
    laborUnit: priceLaborDetail.laborQuantity ?? 1,
    hasMateria3DImage: itemSources.find((cont) => cont === 'materia') !== undefined,
  };

  return topazData;
}

@Injectable()
export class AssembliesEffects {
  constructor(
    private readonly actions$: Actions,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private contentListManagerService: ContentListManagerService,
    private assembliesFacade: AssembliesFacade,
    private router: Router,
    private stateService: StateService
  ) { }

  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadLists),
      switchMap((action) => {
        const categories = [action.categories.rootIdentifier];
        return this.contentListManagerService.loadLists(categories, action.parentListId).pipe(
          map((lists) => {
            return AssembliesActions.loadListsSuccess({ lists: lists });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadListsFailure({ error }));
          })
        )
      })
    )
  );

  tryCreateList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.tryCreateList),
      exhaustMap((action) => {
        const categories = [action.categories.rootIdentifier];
        return this.contentListManagerService.checkListExists(action.contentList.description, categories, action.contentList.parentId).pipe( 
          map((exists) => {
            if (exists) {
              this.toastService.error(this.translocoService.translate('assemblies.manageList.createNewListFailure'));
              return AssembliesActions.createListFailure({ error: 'uniqueListNameRequired'});
            } else {
              return AssembliesActions.createList({ categories: action.categories, contentList : action.contentList });
            }
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.manageList.createNewListFailure'));
            return of(AssembliesActions.createListFailure({ error }));
          })
        );
      })
    )
  );

  createList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createList),
      exhaustMap((action) => {
        const categories = [action.categories.rootIdentifier];
        const contentList = {
          description: action.contentList.description,
          hasChildren: false,
          parentId: action.contentList.parentId,
          isSeeded: false,
        } as ContentList;
        return this.contentListManagerService.addContentList(categories, contentList).pipe(
          map((newList) => {
            this.toastService.success(
              this.translocoService.translate('assemblies.manageList.createNewListSuccess')
            );
            return AssembliesActions.createListSuccess({ categories: action.categories, newList });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.manageList.createNewListFailure'));
            return of(AssembliesActions.createListFailure({ error }));
          })
        );
      })
    )
  );

  createListSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createListSuccess),
      map((action) => {
        return AssembliesActions.addExpandedListKey({ categories: action.categories, listKey: action.newList.parentId });
      })
    )
  );

  renameList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.renameList),
      exhaustMap((action) => {
        return this.contentListManagerService.renameList(action.selectedList.id, action.newListDescription)
          .pipe(
            map(() => {
              this.toastService.success(this.translocoService.translate('assemblies.manageList.editListSuccess'));
              return AssembliesActions.renameListSuccess({ editedListId: action.selectedList.id, newListDescription: action.newListDescription });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('assemblies.manageList.editListFailure'));
              return of(AssembliesActions.renameListFailure({ error }));
            })
          );
      })
    )
  );

  addExpandedListKey$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addExpandedListKey),
      switchMap((action) => {
        const categories = [action.categories.rootIdentifier];
        return this.contentListManagerService.loadLists(categories, action.listKey).pipe(
          map((lists) => {
            return AssembliesActions.loadListsSuccess({ lists });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadListsFailure({ error }));
          })
        );
      })
    )
  );

  moveList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveList),
      switchMap((action) => {
        return this.contentListManagerService.moveList(action.listId, action.destinationListId).pipe(
          map(() => {
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.listMovedSuccess'));
            return AssembliesActions.moveListSuccess({ categories: action.categories, listId: action.listId, newParentId: action.destinationListId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.listMovedFailure'));
            return of(AssembliesActions.moveListFailure());
          })
        );
      })
    )
  );

  moveListSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveListSuccess),
      map((action) => AssembliesActions.addExpandedListKey({ categories: action.categories, listKey: action.newParentId }))
    )
  );
  
  deleteList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteList),
      switchMap((action) => {
        const deletedListId = action.listId;
        return this.contentListManagerService.deleteList(deletedListId).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesListsTree.successDelete')
            );
            return AssembliesActions.deleteListSuccess({ listId: deletedListId });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesListsTree.failureDelete'));
            return of(AssembliesActions.deleteListFailure({ error }));
          })
        );
      })
    )
  );

  loadAssemblyItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblyItems),
      switchMap((action) =>
        this.assembliesService.getAllItems(action.selectedAssemblyId).pipe(
          map((items: AssemblyItemUi[]) => {
            return AssembliesActions.loadAssemblyItemsSuccess({assemblyId: action.selectedAssemblyId, items: items});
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
        return this.assembliesService.editAssembly(action.assemblyId, action.moveRequest).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedSuccess')
            );
            return AssembliesActions.moveAssemblySuccess({ assemblyId: action.assemblyId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.assemblyMovedFailure'));
            return of(AssembliesActions.moveAssemblyFailure());
          })
        )
      })
    )
  );
  
  loadAssemblyItemsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.loadAssemblyItemsSuccess),
        switchMap((action) => 
        {
          this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER_NEW]);
          return of(AssembliesActions.searchForItems({ assemblyItems: action.items }));
        })
      ),
  );

  searchForItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.searchForItems),
      switchMap((action) => {
        //Prevent making a request if there are no items
        if(action.assemblyItems.length === 0) {
          return of(AssembliesActions.addAssemblyItems({assemblyItems: []}));
        }

        const topazItemIds = action.assemblyItems
          .filter((item) => item.source === ItemSourceType.Topaz)
          .map((item) => item.sourceId);

        //Use forkjoin to add support for retriving the items from ContentListManager 
        // const contentListItemIds = action.assemblyItems
        // .filter((item) => item.source === ItemSourceType.ContentListManager)
        // .map((item) => item.sourceId);
        
        return this.stateService.getItemsDetails(topazItemIds).pipe(
          map((items) => {
            const topazResponses = items.map((item) => getTopazData(item));
            const modifiedItems = action.assemblyItems.map((item) => {
              const matchingTopazItem = topazResponses.find((topazItem) => topazItem.sourceId === item.sourceId);
              return {
                ...item,
                itemDescription: matchingTopazItem.itemDescription,
                size: matchingTopazItem.size,
                price: matchingTopazItem.price,
                labor: matchingTopazItem.labor,
                priceUnit: matchingTopazItem.priceUnit,
                laborUnit: matchingTopazItem.laborUnit,
                hasMateria3DImage: matchingTopazItem.hasMateria3DImage
              };
            });
            return AssembliesActions.addAssemblyItems({ assemblyItems: modifiedItems });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.searchForItemsFailure({ error }));
          }) 
        );
      })
    )
  );

  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      switchMap((action) =>
        this.assembliesService.getAllAssemblies(action.listId).pipe(
          map((assembliesResponse: AssemblyResponse[]) => {
            const assemblies = assembliesResponse.map((assemblyResponse) => {
              const assembly : Assembly = {
                id: assemblyResponse.id,
                description: assemblyResponse.description,
                created: new Date(assemblyResponse.created), //TODO verify parsing with different locales
                modified: new Date(assemblyResponse.modified)
              }
              return assembly;
            })
            return AssembliesActions.loadAssembliesSuccess({ assemblies });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.loadAssembliesFailure({ error }));
          })
        )
      )
    )
  );

  createAssembly$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssembly),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER_NEW]))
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
        if (selectedAssembly) { //TODO - check if this can be split into more effects
          let itemRequests = computeItemRequests(action.assemblyItems, trackingAssemblyItems);
          let itemsRequest: ItemsRequest = { assemblyId: selectedAssembly.id, items: itemRequests }

          const replaceAssemblyRequest: ReplaceAssemblyRequest = {
            description: action.name,
            listId: selectedList.id
          };

          //No item changes -> edit only assembly
          if(itemRequests.length === 0) {
            return of(AssembliesActions.saveAssemblyEditAssembly({ replaceAssemblyRequest: replaceAssemblyRequest}));
          }

          return forkJoin([
            // Add error handling in order to prevent unsubscribing from the forkJoin
            this.assembliesService.saveAssemblyItems(itemsRequest).pipe(catchError((error) => {
              return of(error);
            })),
            this.assembliesService.editAssembly(selectedAssembly.id, replaceAssemblyRequest).pipe(catchError((error) => {
              return of(error);
            })),
          ]).pipe(
            switchMap(([saveItemsResponse, editAssemblyResponse]) => {
              if (saveItemsResponse instanceof HttpErrorResponse && editAssemblyResponse instanceof HttpErrorResponse) {
                this.toastService.error(
                  this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
                );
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
                  created: new Date(editAssemblyResponse.created), //TODO handle parsing with correct format
                  modified: new Date(editAssemblyResponse.modified)
                };
                return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({assembly: assembly}));
              } 

              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
              );
              
              const assembly: Assembly = {
                id: selectedAssembly.id,
                description: replaceAssemblyRequest.description,
                created: new Date(editAssemblyResponse.created), //TODO handle parsing with correct format
                modified: new Date(editAssemblyResponse.modified)
              };

              return of(AssembliesActions.saveAssemblySuccess(
                { assembly: assembly, itemsResponse: saveItemsResponse as ItemsResponse }));
            })            
          );
        } else {
          // New assembly created
          const createAssemblyRequest: CreateAssemblyRequest = {
            description: action.name,
            listId: selectedList.id,
            assemblyId: null,
          };
          return this.assembliesService.createAssembly(createAssemblyRequest).pipe(
            switchMap((createAssemblyResponse) => {
              const assembly: Assembly = {
                id: createAssemblyResponse.assemblyId,
                description: createAssemblyRequest.description,
                created: new Date(createAssemblyResponse.created), //TODO handle parsing with correct format
                modified: new Date(createAssemblyResponse.modified)
              };

              let itemRequests = computeItemRequests(action.assemblyItems, trackingAssemblyItems);
              let itemsRequest: ItemsRequest = { assemblyId: assembly.id, items: itemRequests };

              return this.assembliesService.saveAssemblyItems(itemsRequest).pipe(
                switchMap((saveItemsResponse) => {
                  this.toastService.success(
                    this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                  );
                  return of(AssembliesActions.saveAssemblySuccess(
                    { assembly: assembly, itemsResponse: saveItemsResponse }));
                }),
                catchError(() => {
                  this.toastService.error(
                    this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
                  );
                  return of(AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure({assembly}));
                })
              );
            }),
            catchError((error) => {
              this.toastService.error(
                this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
              );
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            })
          );
        }
      })
    )
  );

  saveAssemblyEditAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssemblyEditAssembly),
      withLatestFrom(
        this.assembliesFacade.selectedAssembly$,
      ),
      switchMap(([action, selectedAssembly]) => {
        return this.assembliesService.editAssembly(selectedAssembly.id, action.replaceAssemblyRequest).pipe(
          switchMap((editAssemblyResponse) => {
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly'));
            const assembly: Assembly = {
              id: selectedAssembly.id,
              description: action.replaceAssemblyRequest.description,
              created: new Date(editAssemblyResponse.created), //TODO handle parsing with correct format
              modified: new Date(editAssemblyResponse.modified)
            };
            return of(AssembliesActions.saveAssemblyEditAssemblySucces({ assembly: assembly }));
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly')
            );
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
            this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
            return AssembliesActions.deleteAssemblySuccess({ assemblyId: deleteAssemblyId });
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
            return of(AssembliesActions.deleteAssemblyFailure());
          })
        );
      })
    )
  );

  duplicateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.duplicateAssembly),
      concatMap((action) => {
        if (!action.createAssemblyRequest.assemblyId) {
          // No source assembly id is specified
          this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate')); //TODO - this was missing, add translation
          return of(AssembliesActions.duplicateAssemblyFailure()); 
        }
        return this.assembliesService.createAssembly(action.createAssemblyRequest).pipe(
          map((createAssemblyResponse) => {
            // TODO - maybe pass over only the changes
            const assembly : Assembly = {
              id: createAssemblyResponse.assemblyId,
              description: action.createAssemblyRequest.description,
              created: new Date(createAssemblyResponse.created), //TODO verify parsing with different locales
              modified: new Date(createAssemblyResponse.modified)
            };
            return AssembliesActions.duplicateAssemblySuccess({ assembly }); 
          }),
          catchError(() => {
            this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDuplicate')); //TODO - this was missing, add translation
            return of(AssembliesActions.duplicateAssemblyFailure());
          })
        )
      })
    )
  );
}

function computeItemRequests(updatedAssemblyItems: AssemblyItemUi[], trackingAssemblyItems: AssemblyItemUi[]): ItemRequest[] {
  let createdItems: AssemblyItemUi[] = []; // Newly created items
  let updatedItems: AssemblyItemUi[] = []; // Updated items
  let deletedItemIds: string[] = []; // Deleted items

  deletedItemIds = trackingAssemblyItems
    .filter(trackingItem => !updatedAssemblyItems.some(item => item.id === trackingItem.id))
    .map(trackingItem => trackingItem.id);

  const trackingItemIds = trackingAssemblyItems.map(item => item.id);

  for (const updatedItem of updatedAssemblyItems) {
    if (trackingItemIds.includes(updatedItem.id)) {
      const originalItem = trackingAssemblyItems.find(item => item.id === updatedItem.id);
      if (originalItem && JSON.stringify(updatedItem) !== JSON.stringify(originalItem)) {
        updatedItems.push(updatedItem);
        continue;
      }
    } else {
      createdItems.push(updatedItem);
      continue;
    }
  }

  const itemCreateRequests = assemblyItemUiToItemRequest(OperationType.Create, createdItems);
  const itemUpdateRequests = assemblyItemUiToItemRequest(OperationType.Update, updatedItems);
  const itemDeleteRequests = deletedItemIds.map(id => ({
    operation: OperationType.Delete,
    itemId: id,
    item: null
  }));

  return [...itemCreateRequests, ...itemUpdateRequests, ...itemDeleteRequests];
}

//Convert the processed assembly items list to ItemRequest
function assemblyItemUiToItemRequest(operation: string, assemblyItems: AssemblyItemUi[]): ItemRequest[] {
  return assemblyItems.map((item) => {
    const itemRequest: ItemRequest = {
      operation: operation,
      itemId: operation === OperationType.Create ? null : item.id,
      item: {
        sourceId: item.sourceId,
        source: item.source,
        calculationBase: item.calculationBase,
        quantity: item.quantity,
        frequency: item.frequency
      }
    };
    return itemRequest;
  });
}