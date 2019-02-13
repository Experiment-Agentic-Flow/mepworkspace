import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { PicklistsPartialState } from './picklists.reducer';
import { LoadPicklists, PicklistsLoaded, PicklistsLoadError, PicklistsActionTypes } from './picklists.actions';

@Injectable()
export class PicklistsEffects {
  @Effect()
  loadPicklists$ = this.dataPersistence.fetch(PicklistsActionTypes.LoadPicklists, {
    run: (action: LoadPicklists, state: PicklistsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new PicklistsLoaded([]);
    },

    onError: (action: LoadPicklists, error) => {
      console.error('Error', error);
      return new PicklistsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<PicklistsPartialState>) {}
}
