import { Injectable } from '@angular/core';
import { SharedSettingsFacade } from './shared-settings.facade';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromSharedSettingsDataAccess from './shared-settings.reducer';
import * as SharedSettingsDataAccessActions from './shared-settings.actions';
import { StateService } from '../application-services/state.service';

@Injectable()
export class SharedSettingsEffects {
  loadSharedSettingsDataAccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedSettingsDataAccessActions.loadAllScales),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          //this.stateService.loadScales();
          console.log('scale service called');
        },

        onError: (action, error) => {
          console.error('Error', error);
        },
      })
    )
  );

  constructor(private actions$: Actions, private stateService: SharedSettingsFacade) {}
}
