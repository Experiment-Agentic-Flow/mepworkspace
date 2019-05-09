import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CostLibraryItemsPartialState } from './cost-library-items.reducer';
import {
  LoadCostLibraryItems,
  CostLibraryItemsLoaded,
  CostLibraryItemsLoadError,
  CostLibraryItemsActionTypes
} from './cost-library-items.actions';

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

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<CostLibraryItemsPartialState>) {}
}
