import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { AppconfigPartialState } from './appconfig.reducer';
import { LoadAppconfig, AppconfigLoaded, AppconfigLoadError, AppconfigActionTypes } from './appconfig.actions';

@Injectable()
export class AppconfigEffects {
  @Effect() loadAppconfig$ = this.dataPersistence.fetch(AppconfigActionTypes.LoadAppconfig, {
    run: (action: LoadAppconfig, state: AppconfigPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new AppconfigLoaded([]);
    },

    onError: (action: LoadAppconfig, error) => {
      console.error('Error', error);
      return new AppconfigLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<AppconfigPartialState>) { }
}
