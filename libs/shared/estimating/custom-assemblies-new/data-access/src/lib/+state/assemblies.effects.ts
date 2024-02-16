import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { DiscoveryItemResponse } from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from '@hcworkspace/shared/content/provider/topaz/discovery/util';
import { MeasureType, TopazItem, UiContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, concatMap, exhaustMap, filter, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';

import { StateService } from '../application-services/state.service';
import { AssembliesService } from '../services/assemblies.service';
import { AssetManagerService } from '../services/assetmanager.service';
import { ROUTE_PATHS } from '../util/constants';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesFacade } from './assemblies.facade';
import { ContentListManagementService } from '@hcworkspace/shared/content/list-management/data-access';
import { CONTENT_LIST_ITEM_RESOLVER, ContentList, ContentListItemResolver } from '@hcworkspace/shared/content/list-management/model';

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
    private assetManagerService: AssetManagerService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private assembliesService: AssembliesService,
    private contentListManagementService: ContentListManagementService,
    @Inject(CONTENT_LIST_ITEM_RESOLVER) private itemResolvers: ContentListItemResolver[],
    private assembliesFacade: AssembliesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private stateService: StateService
  ) { }

  loadLists$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadLists),
      switchMap((action) => {
        const categories = [action.categories.rootIdentifier, action.categories.industry, action.categories.region];
        return this.contentListManagementService.loadLists(categories, action.parentListId).pipe(
          map((lists) => {
            const uiLists = lists.map((list) => {
              return {
                ...list,
                industry: action.categories.industry,
              } as UiContentList}
            );
            return AssembliesActions.loadListsSuccess({ lists: uiLists });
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
        const contentList = {
          description: action.contentList.description,
          hasChildren: false,
          parentId: action.contentList.parentId,
          isSeeded: false,
        } as ContentList;
        return this.contentListManagementService.checkListExists(contentList.description, contentList.parentId).pipe( //TODO - this doesn't allow the creation of the same root folder
          map((exists) => {
            if (exists) {
              throw new Error('List already exists'); // TODO - check if this works properly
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
        const categories = [action.categories.rootIdentifier, action.categories.industry, action.categories.region];
        const contentList = {
          description: action.contentList.description,
          hasChildren: false,
          parentId: action.contentList.parentId,
          isSeeded: false,
        } as ContentList;
        return this.contentListManagementService.addContentList(categories, contentList).pipe(
          map((newList) => {
            this.toastService.success(
              this.translocoService.translate('assemblies.manageList.createNewListSuccess')
            );
            const newUiList = {
              ...newList,
              industry: action.categories.industry,
            } as UiContentList;
            return AssembliesActions.createListSuccess({ categories: action.categories, newList: newUiList });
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

  editList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.renameList),
      exhaustMap((action) => {
        return this.contentListManagementService.renameList(action.selectedList.id, action.newListDescription)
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
        const categories = [action.categories.rootIdentifier, action.categories.industry, action.categories.region];
        return this.contentListManagementService.loadLists(categories, action.listKey).pipe(
          map((lists) => {
            const uiLists = lists.map((list) => {
              return {
                ...list,
                industry: action.categories.industry,
              } as UiContentList}
            );
            return AssembliesActions.loadListsSuccess({ lists: uiLists });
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
        return this.contentListManagementService.moveList(action.listId, action.destinationListId).pipe(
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
      // TODO - not clear why we need the categories
      map((action) => AssembliesActions.addExpandedListKey({ categories: action.categories, listKey: action.newParentId }))
    )
  );
  
  deleteList$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteList),
      switchMap((action) => {
        const deletedListId = action.listId;
        return this.contentListManagementService.deleteList(deletedListId).pipe(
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
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) =>
        this.assetManagerService.openAssembly(action.selectedAssemblyId, sessionToken.accessToken).pipe(
          map(() => {
            return AssembliesActions.loadAssemblyItemsSuccess();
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
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]))
      ),
    { dispatch: false }
  );

  moveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.moveAssembly),
      concatMap((action) =>
        this.assembliesService.moveAssembly(action.assemblyId, action.destinationListId).pipe(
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
      )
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

  createAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.createAssembly),
      switchMap(() =>
        this.assetManagerService.createAssembly().pipe(
          map(() => {
            return AssembliesActions.createAssemblySuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.createAssemblyFailure({ error }));
          })
        )
      )
    )
  );

  createAssemblySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.createAssemblySuccess),
        tap(() => this.router.navigate([ROUTE_PATHS.ASSEMBLY_BUILDER]))
      ),
    { dispatch: false }
  );

  saveAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.saveAssembly),
      withLatestFrom(
        this.assembliesFacade.selectedList$,
        this.mepAuthenticateFacade.sessionToken$,
        this.assembliesFacade.selectedAssembly$
      ),
      switchMap(([action, selectedList, sessionToken, selectedAssembly]) =>
        this.assetManagerService
          .saveAssembly(
            action.name,
            selectedList.id,
            sessionToken.name,
            sessionToken.accessToken,
            selectedAssembly?.path.split('/').pop() //TODO: should be replace with selectedAssembly?.id
          )
          .pipe(
            map((assembly) => {
              this.toastService.success(
                this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
              );
              return AssembliesActions.saveAssemblySuccess({ assembly });
            }),
            catchError((error) => {
              this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureSaveAssembly'));
              return of(AssembliesActions.saveAssemblyFailure({ error }));
            })
          )
      )
    )
  );

  updateAssemblyItemIn3D$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.updateAssemblyItemIn3D),
      concatMap((action) => {
        return this.assetManagerService.updateItem(action.id, action.measureType, action.quantity).pipe(
          map(() => {
            return AssembliesActions.updateAssemblyItemIn3DSuccess();
          }),
          catchError((error) => {
            this.toastService.error(error);
            return of(AssembliesActions.updateAssemblyItem3DFailure({ error }));
          })
        );
      })
    )
  );

  addAssemblyItemIn3D$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.addAssemblyItemIn3D),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) => {
        return this.assetManagerService.addItem(action.item, sessionToken.accessToken).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesContentSearch.successAddItem')
            );
            return AssembliesActions.addAssemblyItemIn3DSuccess();
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assembliesContentSearch.failureAddItem')
            );
            return of(AssembliesActions.addAssemblyItemIn3DFailure({ error }));
          })
        );
      })
    )
  );

  deleteAssemblyItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.deleteAssemblyItem),
      concatMap((action) => {
        return this.assetManagerService.deleteItem(action.id).pipe(
          map(() => {
            this.toastService.success(
              this.translocoService.translate('assemblies.assemblyDetailsGrid.successDeleteItem')
            );
            return AssembliesActions.deleteAssemblyItemIn3DSuccess({ id: action.id });
          }),
          catchError((error) => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assemblyDetailsGrid.failureDeleteItem')
            );
            return of(AssembliesActions.deleteAssemblyItemFailure({ error }));
          })
        );
      })
    )
  );

  clearInMemoryDatabase$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.clearInMemoryDatabase),
      switchMap(() =>
        this.assetManagerService.clearInMemoryDatabase().pipe(
          map(() => {
            return AssembliesActions.clearInMemoryDatabaseSuccess();
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(AssembliesActions.clearInMemoryDatabaseFailure({ error }));
          })
        )
      )
    )
  );

  clearInMemoryDatabaseSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.clearInMemoryDatabaseSuccess),
        tap(() => this.assetManagerService.reset())
      ),
    { dispatch: false }
  );

  loadAssemblies$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssembliesActions.loadAssemblies),
      switchMap((action) =>
        this.assembliesService.getAssemblies(action.listId).pipe(
          map((assemblies) => {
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
      concatMap((action) =>
        this.assembliesService.duplicateAssembly(action.assemblyId).pipe(
          map((item) => {
            return AssembliesActions.duplicateAssemblySuccess({ assembly: item });
          }),
          catchError(() => {
            return of(AssembliesActions.duplicateAssemblyFailure());
          })
        )
      )
    )
  );
}
