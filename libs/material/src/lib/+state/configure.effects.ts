import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { ConfigureState } from './configure.reducer';
import {
  LoadConfigure,
  ConfigureLoaded,
  ConfigureLoadError,
  ConfigureActionTypes
} from './configure.actions';

@Injectable()
export class ConfigureEffects {
  @Effect()
  loadConfigure$ = this.dataPersistence.fetch(
    ConfigureActionTypes.LoadConfigure,
    {
      run: (action: LoadConfigure, state: ConfigureState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return new ConfigureLoaded([]);
      },

      onError: (action: LoadConfigure, error) => {
        console.error('Error', error);
        return new ConfigureLoadError(error);
      }
    }
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<ConfigureState>
  ) {}
}
