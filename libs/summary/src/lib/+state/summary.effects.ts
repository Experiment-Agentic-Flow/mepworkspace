import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SummaryPartialState } from './summary.reducer';
import { LoadSummary, SummaryLoaded, SummaryLoadError, SummaryActionTypes } from './summary.actions';

@Injectable()
export class SummaryEffects {
  @Effect()
  loadSummary$ = this.dataPersistence.fetch(SummaryActionTypes.LoadSummary, {
    run: (action: LoadSummary, state: SummaryPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new SummaryLoaded([]);
    },

    onError: (action: LoadSummary, error) => {
      console.error('Error', error);
      return new SummaryLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<SummaryPartialState>) {}
}
