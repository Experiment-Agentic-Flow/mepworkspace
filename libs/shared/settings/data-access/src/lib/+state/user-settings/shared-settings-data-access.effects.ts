import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromSharedSettingsDataAccess from './shared-settings-data-access.reducer';
import * as SharedSettingsDataAccessActions from './shared-settings-data-access.actions';

@Injectable()
export class SharedSettingsDataAccessEffects {
  loadSharedSettingsDataAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.loadSharedSettingsDataAccess),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return SharedSettingsDataAccessActions.loadSharedSettingsDataAccessSuccess({ sharedSettingsDataAccess: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return SharedSettingsDataAccessActions.loadSharedSettingsDataAccessFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
