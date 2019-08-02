import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { WbsItemsPartialState } from './wbs-items.reducer';
import {
  LoadWbsItems,
  WbsItemsLoaded,
  WbsItemsLoadError,
  WbsItemsActionTypes,
  CreateWbsItem,
  WbsItemCreated
} from './wbs-items.actions';
import { mergeMap } from 'rxjs/operators';
import { WbsService } from '../../wbses/services/wbs.service';

@Injectable()
export class WbsItemsEffects {
  @Effect()
  loadWbsItems$ = this.dataPersistence.fetch(WbsItemsActionTypes.LoadWbsItems, {
    run: (action: LoadWbsItems, state: WbsItemsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new WbsItemsLoaded([]);
    },

    onError: (action: LoadWbsItems, error) => {
      console.error('Error', error);
      return new WbsItemsLoadError(error);
    }
  });

  @Effect()
  createWbsItems$ = this.dataPersistence.pessimisticUpdate(WbsItemsActionTypes.CreateWbsItem, {
    run: (action: CreateWbsItem) => {
      return this.wbsService.add(action.payload).pipe(mergeMap(data => [new WbsItemCreated(data)]));
    },
    onError: (action: CreateWbsItem, error) => {
      console.error('Error', error);
      return new WbsItemsLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private wbsService: WbsService,
    private dataPersistence: DataPersistence<WbsItemsPartialState>
  ) {}
}
