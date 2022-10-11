import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { GetSession, MepAuthenticateActionTypes } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, switchMap, tap } from 'rxjs/operators';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
          this.router.navigate(['']) //TODO - do we need to do anything?
        })
      ),
    { dispatch: false }
  );

  checkSessionAcquired$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ApplicationSettingsActionTypes.clearApplicationSettings),
      map(() => new GetSession())
    )
  );

  dispatchGainSight$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          ApplicationSettingsActionTypes.loadApplicationSettingsSuccess,
          ApplicationSettingsActionTypes.saveApplicationSettingsSuccess
        ),
        switchMap((action) => [
          LoginOrchestrationActions.sendGainsightInfo(),
        ]),
      )
  );
}
