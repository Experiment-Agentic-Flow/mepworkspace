import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { SummaryActionTypes, LoadPipingItems, PipingItemsLoaded, PipingItemsLoadError } from './summary.actions';

@Injectable()
export class SummaryEffects {
  @Effect()
  loadPipingItems$ = this.dataPersistence.fetch(SummaryActionTypes.LoadPipingItems, {
    run: (action: LoadPipingItems, state: SummaryPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new PipingItemsLoaded([]);
    },

    onError: (action: LoadPipingItems, error) => {
      console.error('Error', error);
      return new PipingItemsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<SummaryPartialState>) {}
}
