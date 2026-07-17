import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

import {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError,
  WbsItemsActionTypes,
  CreateWbsItem,
  WbsItemCreated,
  WbsItemDelete,
  WbsItemDeleted,
  WbsItemDeleteError,
  WbsItemEdit,
  WbsItemEdited,
} from './wbs-items.actions';
import { mergeMap, mapTo, map } from 'rxjs/operators';
import { WbsService } from '../services/wbs.service';
import { WbsItemDto } from '../models/dto/wbsitem';

@Injectable()
export class WbsItemsEffects {
  loadWbsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsItemsActionTypes.LoadWbsItems),
      fetch({
        run: (action: LoadWbsItems) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.wbsService.getWbsItems().pipe(
            map((data) => {
              return new WbsItemsLoaded(data);
            })
          );
        },

        onError: (action: LoadWbsItems, error) => {
          console.error('Error', error);
          return new WbsItemsLoadError(error);
        },
      })
    )
  );

  createWbsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsItemsActionTypes.CreateWbsItem),
      pessimisticUpdate({
        run: (action: CreateWbsItem) => {
          return this.wbsService.add(action.payload).pipe(mergeMap((data) => [new WbsItemCreated(data)]));
        },
        onError: (action: CreateWbsItem, error) => {
          console.error('Error', error);
          return new WbsItemsLoadError(error);
        },
      })
    )
  );

  editWbsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsItemsActionTypes.WbsItemEdit),
      pessimisticUpdate({
        run: (action: WbsItemEdit) => {
          return this.wbsService
            .update<WbsItemDto>(action.payload.id, action.patch)
            .pipe(mergeMap((data) => [new WbsItemEdited(data)]));
        },
        onError: (action: WbsItemEdit, error) => {
          console.error('Error', error);
          return new WbsItemsLoadError(error);
        },
      })
    )
  );

  deleteWbsItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsItemsActionTypes.WbsItemDelete),
      fetch({
        run: (action: WbsItemDelete) => {
          return this.wbsService.delete(action.id).pipe(mapTo(new WbsItemDeleted(action.id)));
        },
        onError: (action: WbsItemDelete, error) => {
          console.error('Error', error);
          return new WbsItemDeleteError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private wbsService: WbsService
  ) {}
}
