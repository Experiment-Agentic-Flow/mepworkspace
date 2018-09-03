import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { EstimatesState } from './estimates.reducer';
import {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimatesActionTypes
} from './estimates.actions';

@Injectable()
export class EstimatesEffects {
  @Effect()
  loadEstimates$ = this.dataPersistence.fetch(
    EstimatesActionTypes.LoadEstimates,
    {
      run: (action: LoadEstimates, state: EstimatesState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return new EstimatesLoaded([]);
      },

      onError: (action: LoadEstimates, error) => {
        console.error('Error', error);
        return new EstimatesLoadError(error);
      }
    }
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EstimatesState>
  ) {}
}
