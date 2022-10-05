import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { GetSession, MepAuthenticateActionTypes, MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { EMPTY } from 'rxjs';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router, private authenticateFacade: MepAuthenticateFacade) { }

  setToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      tap(() => {
          console.log("LoginOrchestrationEffects", "setToken");
          this.router.navigate([''])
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
