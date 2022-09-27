import { Injectable } from '@angular/core';
import { createEffect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { WbsItemsPartialState } from './wbs-items.reducer';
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
  WbsItemEdited
} from './wbs-items.actions';
import { mergeMap, mapTo, map } from 'rxjs/operators';
import { WbsService } from '../services/wbs.service';
import { WbsDto } from '../models/dto/wbs';

@Injectable()
export class WbsItemsEffects {
  loadWbsItems$ = createEffect(() => this.dataPersistence.fetch(WbsItemsActionTypes.LoadWbsItems, {
    run: (action: LoadWbsItems, state: WbsItemsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.wbsService.getWbses().pipe(
        map(data => {
          return new WbsItemsLoaded(data);
        })
      );
    },

    onError: (action: LoadWbsItems, error) => {
      console.error('Error', error);
      return new WbsItemsLoadError(error);
    }
  }));

  createWbsItems$ = createEffect(() => this.dataPersistence.pessimisticUpdate(WbsItemsActionTypes.CreateWbsItem, {
    run: (action: CreateWbsItem) => {
      return this.wbsService.add(action.payload).pipe(mergeMap(data => [new WbsItemCreated(data)]));
    },
    onError: (action: CreateWbsItem, error) => {
      console.error('Error', error);
      return new WbsItemsLoadError(error);
    }
  }));

  editWbsItems$ = createEffect(() => this.dataPersistence.pessimisticUpdate(WbsItemsActionTypes.WbsItemEdit, {
    run: (action: WbsItemEdit) => {
      return this.wbsService.update<WbsDto>(action.payload.id, action.patch).pipe(mergeMap(data => [new WbsItemEdited(data)]));
    },
    onError: (action: WbsItemEdit, error) => {
      console.error('Error', error);
      return new WbsItemsLoadError(error);
    }
  }));

  deleteWbsItems$ = createEffect(() => this.dataPersistence.fetch(WbsItemsActionTypes.WbsItemDelete, {
    run: (action: WbsItemDelete) => {
      return this.wbsService.delete(action.id).pipe(mapTo(new WbsItemDeleted(action.id)));
    },
    onError: (action: WbsItemDelete, error) => {
      console.error('Error', error);
      return new WbsItemDeleteError(error);
    }
  }));

  constructor(
    private actions$: Actions,
    private wbsService: WbsService,
    private dataPersistence: DataPersistence<WbsItemsPartialState>
  ) {}
}
