import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { map, switchMap, tap } from 'rxjs/operators';
import { AssetManagerService } from '../services/assetmanager.service';

import * as AssembliesActions from './assemblies.actions';

@Injectable()
export class AssembliesEffects {
  init$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AssembliesActions.setAssetManager),
        switchMap((action) => {
          debugger;
          return this.assetManagerService.configAuth(action.environment, action.accessToken, action.idToken)
            .pipe(
              map(isConfigured => {
                debugger
                return AssembliesActions.setAssetManagerSuccess({isConfigured});
              })
            );
        })
      )
  );

  constructor(
    private readonly actions$: Actions,
    private assetManagerService: AssetManagerService
  ) { }
}
