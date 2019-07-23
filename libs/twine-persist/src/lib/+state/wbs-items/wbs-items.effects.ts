import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { WbsItemsPartialState } from './wbs-items.reducer';
import { LoadWbsItems, WbsItemsLoaded, WbsItemsLoadError, WbsItemsActionTypes } from './wbs-items.actions';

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

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<WbsItemsPartialState>) {}
}
