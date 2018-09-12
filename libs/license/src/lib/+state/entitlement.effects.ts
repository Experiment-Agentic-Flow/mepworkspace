import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { EntitlementState } from './entitlement.reducer';
import {
  LoadEntitlement,
  EntitlementLoaded,
  EntitlementLoadError,
  EntitlementActionTypes
} from './entitlement.actions';

@Injectable()
export class EntitlementEffects {
  @Effect()
  loadEntitlement$ = this.dataPersistence.fetch(
    EntitlementActionTypes.LoadEntitlement,
    {
      run: (action: LoadEntitlement, state: EntitlementState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
        return new EntitlementLoaded([]);
      },

      onError: (action: LoadEntitlement, error) => {
        console.error('Error', error);
        return new EntitlementLoadError(error);
      }
    }
  );

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EntitlementState>
  ) {}
}
