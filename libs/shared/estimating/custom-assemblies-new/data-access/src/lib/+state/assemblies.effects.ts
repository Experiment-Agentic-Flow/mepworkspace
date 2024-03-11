import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { Assembly, AssemblyItem, CalculationBaseType, CreateAssemblyRequest, ContentList, MeasureType, TopazItem, ReplaceAssemblyRequest, AssemblyResponse } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, exhaustMap, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { AssembliesService } from '../services/assemblies.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { ContentListManagerService } from '../services/content-list-manager.service';

function mapDiscoveryItemResponseToTopazItem(item: DiscoveryItemResponse): TopazItem {
  const itemSources = discoveryItemMapper.determineModelSources(item);
  const priceLaborDetail = discoveryItemMapper.determinePriceLaborDetail(item);

  const topazItem: TopazItem = {
    id: item.componentId,
    itemDescription: item.product.name,
    size: discoveryItemMapper.componentSize(item),
    price: priceLaborDetail.unitPrice ?? 0,
    labor: priceLaborDetail.laborHours ?? 0,
    priceUnit: priceLaborDetail.priceQuantity ?? 1,
    laborUnit: priceLaborDetail.laborQuantity ?? 1,
    measureType: item.attributes.measureType as MeasureType,
    hasMateria3DImage: itemSources.find((cont) => cont === 'materia') !== undefined,
  };

  return topazItem;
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
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private stateService: StateService
  ) { }

  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadLists),
      switchMap((action) => {
        const categories = [action.categories.rootIdentifier, action.categories.region];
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
        const categories = [action.categories.rootIdentifier, action.categories.region];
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
        const categories = [action.categories.rootIdentifier, action.categories.region];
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
        const categories = [action.categories.rootIdentifier, action.categories.region];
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
          map((items: AssemblyItem[]) => {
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

  loadAssemblyItemsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.loadAssemblyItemsSuccess),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER_NEW]))
      ),
    { dispatch: false }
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

  searchForTopazItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.searchForTopazItems),
      switchMap((action) => {
        return this.stateService.getItemsDetails(action.topazIds).pipe(
          map((items) => {
            const topazItems: TopazItem[] = items.map((item) => mapDiscoveryItemResponseToTopazItem(item));
            return AssembliesActions.addTopazItem({ topazItems });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.searchForTopazItemsFailure({ error }));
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
        this.assembliesFacade.selectedAssembly$
      ),
      switchMap(([action, selectedList, selectedAssembly]) => {
        if (selectedAssembly) {
          //  TODO save item changes
          const replaceAssemblyRequest : ReplaceAssemblyRequest = {
            description: action.name,
            listId: selectedList.id
          };

          return this.assembliesService.editAssembly(selectedAssembly.id, replaceAssemblyRequest).pipe(
            map((replaceAssemblyResponse) => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
              );
              // TODO - maybe pass over only the changes
              const assembly : Assembly = {
                id: selectedAssembly.id,
                description: replaceAssemblyRequest.description,
                created: new Date(replaceAssemblyResponse.created), //TODO handle parsing with correct format
                modified: new Date(replaceAssemblyResponse.modified)
              };
              return AssembliesActions.saveAssemblySuccess({ assembly });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            })
          )
        } else {
          // TODO save item changes
          const createAssemblyRequest : CreateAssemblyRequest = {
            description: action.name,
            listId: selectedList.id,
            assemblyId: null,
          };
          return this.assembliesService.createAssembly(createAssemblyRequest).pipe(
              map((createAssemblyResponse) => {
                this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );
                // TODO - maybe pass over only the changes
                const assembly : Assembly = {
                  id: createAssemblyResponse.assemblyId,
                  description: createAssemblyRequest.description,
                  created: new Date(createAssemblyResponse.created), //TODO handle parsing with correct format
                  modified: new Date(createAssemblyResponse.modified)
                };
                return AssembliesActions.saveAssemblySuccess({ assembly });
              }),
              catchError((error) => {
                this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
                return of(AssembliesActions.saveAssemblyFailure({ error }));
              })
            )
        }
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
