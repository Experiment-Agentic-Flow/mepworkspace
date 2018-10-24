import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { TakeoffState } from './takeoff.reducer';
import {
  LoadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError,
  TakeoffActionTypes
} from './takeoff.actions';

@Injectable()
export class TakeoffEffects {
  @Effect()
  loadTakeoff$ = this.dataPersistence.fetch(TakeoffActionTypes.LoadTakeoff, {
    run: (action: LoadTakeoff, state: TakeoffState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new TakeoffLoaded([]);
    },

    onError: (action: LoadTakeoff, error) => {
      console.error('Error', error);
      return new TakeoffLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<TakeoffState>
  ) {}
}
