import { select, Store } from '@ngrx/store';
import { getTakeoffLists } from './item-manager.selectors';
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { ItemManagerService } from './../../services/item-manager.service';
import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { ItemManagerPartialState } from './item-manager.reducer';
import * as ItemManagerActions from './item-manager.actions';
import { TranslocoService } from '@ngneat/transloco';
import { map, catchError, concatMap, withLatestFrom, tap, switchMap, filter } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class ItemManagerEffects {
  constructor(
      private actions$: Actions<ItemManagerActions.ItemManagerActionsUnion>,
      private dataPersistence: DataPersistence<ItemManagerPartialState>,
      private translocoService: TranslocoService,
      private itemManagerService: ItemManagerService,
      private regionService: MepFeatureApi,
      private store$: Store<ItemManagerPartialState>) {}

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
            ItemManagerActions.loadFolderError(this.translocoService.translateObject('itemManager.loadError'))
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
            ItemManagerActions.saveFolderError(this.translocoService.translateObject('itemManager.saveError'))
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
            ItemManagerActions.editFolderError(this.translocoService.translateObject('itemManager.editError'))
          );
        })
      );
    })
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
            ItemManagerActions.loadItemListError(this.translocoService.translateObject('itemManager.loadItemListError'))
          );
        })
      )
    })
  ));

  loadTakeoffLists$ = createEffect(() => this.actions$.pipe(
    ofType(ItemManagerActions.loadTakeoffLists.type),
    concatMap(action => {
      return this.itemManagerService.loadTakeoffLists().pipe(
        map(takeoffLists => {
          return ItemManagerActions.loadTakeoffListsSuccess(takeoffLists);
        }),
        catchError(_ => {
          return of(
            ItemManagerActions.loadTakeoffListsFailed(this.translocoService.translateObject('itemManager.loadTakeoffListsError'))
          );
        })
      );
    })
  ));

  addTakeoffList$ = createEffect(() => this.actions$.pipe(
      ofType(ItemManagerActions.addTakeoffList),
      withLatestFrom(this.store$.pipe(select(getTakeoffLists)), this.regionService.region$),
      switchMap(([action, takeoffLists, region]) => {
          const exists = takeoffLists.filter( t => t.name === action.payload).length;
          return exists ?
              of(ItemManagerActions.addTakeoffListFailed(this.translocoService.translateObject('itemManager.duplicateTakeofflistError'))) :
              this.itemManagerService.saveTakeoffList(action.payload, region).pipe(
                 switchMap(res => [
                   ItemManagerActions.addTakeoffListSuccess(res),
                   ItemManagerActions.setSelectedItem(res.id)
               ])
           )
      }),
      catchError(_ => {
         return of(
           ItemManagerActions.addTakeoffListFailed(this.translocoService.translateObject('itemManager.addTakeofflistError'))
         );
       }),
  ));
}