import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromLicense from './license.reducer';
import * as LicenseActions from './license.actions';

@Injectable()
export class LicenseEffects {
  loadLicense$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LicenseActions.loadLicense),
      fetch({
        run: (action) => {
          // Your custom service 'load' logic goes here. For now just return a success action...
          return LicenseActions.loadLicenseSuccess({ license: [] });
        },

        onError: (action, error) => {
          console.error('Error', error);
          return LicenseActions.loadLicenseFailure({ error });
        },
      })
    )
  );

  constructor(private actions$: Actions) {}
}
