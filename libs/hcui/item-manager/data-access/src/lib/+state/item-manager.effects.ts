import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ItemManagerFacade } from './item-manager.facade';
import { MepFeatureApi } from '@hcworkspace/shared/feature-flags/data-access';
import { ItemManagerService } from '../services/item-manager.service';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { ItemManagerPartialState } from './item-manager.reducer';
import * as ItemManagerActions from './item-manager.actions';
import { TranslocoService } from '@ngneat/transloco';
import { map, catchError, concatMap, withLatestFrom, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { FavoriteViewModel } from '@hcworkspace/hcui/item-manager/model';

@Injectable()
export class ItemManagerEffects {
  constructor(
      private actions$: Actions<ItemManagerActions.ItemManagerActionsUnion>,
      private dataPersistence: DataPersistence<ItemManagerPartialState>,
      private translocoService: TranslocoService,
      private itemManagerService: ItemManagerService,
      private itemManagerFacade: ItemManagerFacade,
      private regionService: MepFeatureApi,
      private toastService: ToastService
  ) {}

  loadFolder$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.loadFolder.type),
    concatMap( action => {
      return this.itemManagerService.loadFolder(action.folderId, action.origin, action.discriminator).pipe(
        map( retrievedFolder => {
          return ItemManagerActions.loadFolderSuccess(retrievedFolder);
        }),
        catchError(_ => {
          return of(
            // ItemManagerActions.saveFolderUndo(action.payload.id)),
            ItemManagerActions.loadFolderError(this.translocoService.translateObject('itemManagerFeature.itemManager.loadError'))
          );
        })
      )
    })
  ));

  saveFolder$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.saveFolder.type),
    concatMap( action => {
      return this.itemManagerService.saveFolder(action.payload).pipe(
        map(savedFolder => {
          return ItemManagerActions.saveFolderSuccess(savedFolder);
        }),
        catchError(_ => {
          return of(
            // ItemManagerActions.saveFolderUndo(action.payload.id)),
            ItemManagerActions.saveFolderError(this.translocoService.translateObject('itemManagerFeature.itemManager.saveError'))
          );
        })
      );
    })
  ));

  editFolder$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.editFolder.type),
    concatMap( action => {
      return this.itemManagerService.editFolder(action.payload).pipe(
        map(editedFolder => {
          return ItemManagerActions.editFolderSuccess(editedFolder);
        }),
        catchError(_ => {
          return of(
            ItemManagerActions.editFolderError(this.translocoService.translateObject('itemManagerFeature.itemManager.editError'))
          );
        })
      );
    })
  ));

  deleteFolder$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.deleteFolder),
    withLatestFrom(this.itemManagerFacade.selectedItemId$, this.itemManagerFacade.isSelectedItemList$),
    concatMap(([_, selectedId, isList]) => {
      return this.itemManagerService.deleteFolder(selectedId).pipe(
        map( _ => ItemManagerActions.deleteFolderSuccess(selectedId)),
        catchError(_ => {
          const errMessageKey = isList
              ? 'itemManagerFeature.itemManager.deleteItemListDialog.deleteItemListErrorMessage'
              : 'itemManagerFeature.itemManager.deleteFolderDialog.deleteFolderErrorMessage';
          this.toastService.error(this.translocoService.translate(errMessageKey));
          return of(ItemManagerActions.deleteFolderError(this.translocoService.translateObject(errMessageKey)));
        }))
      }
    )
  ));

  loadItemList$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.loadItemList.type),
    concatMap( action => {
      return this.itemManagerService.loadItemList(action.listId, action.origin, action.discriminator).pipe(
        map( retrievedItemList => {
          return ItemManagerActions.loadItemListSuccess(retrievedItemList);
        }),
        catchError(_ => {
          return of(
            ItemManagerActions.loadItemListError(this.translocoService.translateObject('itemManagerFeature.itemManager.loadItemListError'))
          );
        })
      )
    })
  ));

  loadFavoriteLists$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.loadFavoriteLists.type),
    concatMap(action => {
      return this.itemManagerService.loadFavoriteLists().pipe(
        map(favoriteLists => {
          return ItemManagerActions.loadFavoriteListsSuccess(favoriteLists);
        }),
        catchError(_ => {
          return of(
            ItemManagerActions.loadFavoriteListsFailed(this.translocoService.translateObject('itemManager.loadFavoriteListsError'))
          );
        })
      );
    })
  ));

  deleteFavoriteList$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.deleteFavoriteList.type),
    concatMap(action => {
      return this.itemManagerService.deleteFavoriteList(action.payload).pipe(
        map(result => {
          return ItemManagerActions.deleteFavoriteListSuccess(action.payload);
        }),
        catchError(_ => {
          console.error(_);
          return of(ItemManagerActions.deleteFavoriteListFailed(null));
        })
      );
    })
  ));

  deleteFavoriteItem$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.deleteFavoriteItem.type),
    concatMap(action => {
      return this.itemManagerService.deleteFavoriteItem(action.favoriteId, action.favoriteItemId).pipe(
        map(result => {
          return ItemManagerActions.deleteFavoriteItemSuccess(action.favoriteItemId);
        }),
        catchError(_ => {
          console.error(_);
          return of(ItemManagerActions.deleteFavoriteItemFailed(null));
        })
      );
    })
  ));

  addFavoriteList$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.addFavoriteList),
      concatMap((action) => this.itemManagerService.saveFavoriteList(action.payload)),
      switchMap(res => [
          ItemManagerActions.addFavoriteListSuccess(res),
          ItemManagerActions.setSelectedItem(res.id)
      ]),
      catchError(_ => {
         return of(
           ItemManagerActions.addFavoriteListFailed(this.translocoService.translateObject('itemManagerFeature.favorites.addFavoriteListError'))
         );
       })
  ));

    createCustomItem$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.createCustomItem.type),
      concatMap((action) => this.itemManagerService.createCustomItem(action.payload)),
      switchMap(createdItem => [
               ItemManagerActions.createCustomItemSuccess(createdItem)
        ]),
      catchError(_ => {
        return of(
          ItemManagerActions.createCustomItemError(this.translocoService.translateObject('itemManagerFeature.itemManager.createCustomItemError'))
        );
      })
    ));

    editCustomItem$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.editCustomItem.type),
      concatMap((action) => this.itemManagerService.updateCustomItem(action.payload)),
      switchMap(updatedItem => [
               ItemManagerActions.editCustomItemSuccess(updatedItem)
        ]),
      catchError(_ => {
        return of(
          ItemManagerActions.editCustomItemError(this.translocoService.translateObject('itemManagerFeature.itemManager.editCustomItemError'))
        );
      })
    ));

    loadMaterialsList$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.loadMaterialsList.type),
      concatMap(action => {
        return this.itemManagerService.loadMaterialsList().pipe(
          map(materialsList => {
            return ItemManagerActions.loadMaterialsListSuccess(materialsList);
          }),
          catchError(_ => {
            return of(
              ItemManagerActions.loadMaterialsListFailed(this.translocoService.translateObject('itemManager.loadAllMaterialsListError'))
            );
          })
        );
      })
    ));

    loadItemTypesList$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.loadItemTypesList.type),
      concatMap(action => {
        return this.itemManagerService.loadItemTypesList().pipe(
          map(itemTypesList => {
            return ItemManagerActions.loadItemTypesListSuccess(itemTypesList);
          }),
          catchError(_ => {
            return of(
              ItemManagerActions.loadItemTypesListFailed(this.translocoService.translateObject('itemManager.loadAllItemTypesListError'))
            );
          })
        );
      })
    ));

    loadManufacturersList$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.loadManufacturersList.type),
      concatMap(action => {
        return this.itemManagerService.loadManufacturersList().pipe(
          map(manufacturersList => {
            return ItemManagerActions.loadManufacturersListSuccess(manufacturersList);
          }),
          catchError(_ => {
            return of(
              ItemManagerActions.loadManufacturersListFailed(this.translocoService.translateObject('itemManager.loadAllManufacturersListError'))
            );
          })
        );
      })
    ));

    getPartList$ = createEffect(() => this.actions$.pipe(
        ofType(ItemManagerActions.getItemListParts.type),
        concatMap( action => {
          return this.itemManagerService.getPartList(action.payload).pipe(
              map(parts => {
                return ItemManagerActions.getItemListPartsSuccess(parts);
              }),
              catchError(_ => {
                return of(
                  ItemManagerActions.getItemListPartsError(this.translocoService.translateObject('itemManagerFeature.itemManager.getPartListError'))
                );
              })
          );
        })
    ));

  deleteCustomItem$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.deleteCustomItem),
    concatMap(action => {
      return this.itemManagerService.deleteCustomItem(action.payload).pipe(
        map(result => ItemManagerActions.deleteCustomItemSuccess(result)),
        catchError(_ => of(ItemManagerActions.deleteCustomItemError(this.translocoService.translateObject('itemManagerFeature.itemManager.deleteCustomItemError'))))
      );
    })
  ));

  loadFavorite$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.loadFavorite.type),
    concatMap( action => {
      return this.itemManagerService.loadFavorite(action.favoriteId).pipe(
        map( favorite => {
          return ItemManagerActions.loadFavoriteSuccess(favorite);
        }),
        catchError(_ => {
          return of(
            ItemManagerActions.loadFavoriteFailed(this.translocoService.translateObject('itemManagerFeature.favorites.loadFavoriteError'))
          );
        })
      )
    })
  ));

  saveFavoriteListItem$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.addFavoriteListItem.type),
    concatMap( action => {
      return this.itemManagerService.saveFavoriteItems(action.payload.favoriteId,action.payload.favoriteListItem).pipe(
        map(savedItems => {
          this.toastService.success(this.translocoService.translate('itemManagerFeature.favorites.saveFavoriteListItemSuccess'));
          return ItemManagerActions.addFavoriteListItemSuccess(savedItems[0]);
        }),
        catchError((err) => {
          this.toastService.error(this.translocoService.translateObject('itemManagerFeature.favorites.saveFavoriteListItemError'));
          return of(ItemManagerActions.addFavoriteListItemFailed({message: err}));
        })
      )
    })
  ));

  saveSeedData$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.saveSeedData),
    concatMap(action => {
      return this.itemManagerService.saveSeedData(action.payload).pipe(
        map(seedData => {
          return ItemManagerActions.saveSeedDataSuccess(seedData);
        }),
        catchError((err) => {
          return of(ItemManagerActions.saveSeedDataFailed({message: err}));
        })
      )
    })
  ));


}
