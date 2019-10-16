import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnitsPartialState } from './units.reducer';
import { LoadUnits, UnitsLoaded, UnitsLoadError, UnitsActionTypes } from './units.actions';

@Injectable()
export class UnitsEffects {
  @Effect() loadUnits$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnits, {
    run: (action: LoadUnits, state: UnitsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new UnitsLoaded([]);
    },

    onError: (action: LoadUnits, error) => {
      console.error('Error', error);
      return new UnitsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<UnitsPartialState>) {}
}
