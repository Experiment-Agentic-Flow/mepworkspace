import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CostLibraryItemsPartialState } from './cost-library-items.reducer';
import {
  LoadCostLibraryItems,
  CostLibraryItemsLoaded,
  CostLibraryItemsLoadError,
  CreateCostLibraryItem,
  CostLibraryItemCreated,
  CostLibraryItemCreateError,
  CostLibraryItemsActionTypes
} from './cost-library-items.actions';
import { CostLibraryItemService } from '../../costlibraries/services/costlibraryitem.service';
import { mergeMap } from 'rxjs/operators';

@Injectable()
export class CostLibraryItemsEffects {
  @Effect()
  loadCostLibraryItems$ = this.dataPersistence.fetch(CostLibraryItemsActionTypes.LoadCostLibraryItems, {
    run: (action: LoadCostLibraryItems, state: CostLibraryItemsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new CostLibraryItemsLoaded([]);
    },

    onError: (action: LoadCostLibraryItems, error) => {
      console.error('Error', error);
      return new CostLibraryItemsLoadError(error);
    }
  });

  @Effect()
  createCostlibrarieItem$ = this.dataPersistence.pessimisticUpdate(CostLibraryItemsActionTypes.CreateCostLibraryItem, {
    run: (action: CreateCostLibraryItem) => {
      return this.costLibraryItemsService
        .createCostLibraryItem(action.payload)
        .pipe(mergeMap(data => [new CostLibraryItemCreated(data)]));
    },
    onError: (action: CreateCostLibraryItem, error) => {
      console.error('Error', error);
      return new CostLibraryItemCreateError(error);
    }
  });

  constructor(
    private actions$: Actions, 
    private costLibraryItemsService: CostLibraryItemService,
    private dataPersistence: DataPersistence<CostLibraryItemsPartialState>)
    {}
}
