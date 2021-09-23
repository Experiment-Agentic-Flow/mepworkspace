import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MepAuthenticateActionTypes, MepCredentialService, LogoutSuccess, MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Actions, Effect, ofType } from '@ngrx/effects';
import { filter, tap, withLatestFrom } from 'rxjs/operators';

@Injectable()
export class LoginOrchestrationEffects {
  constructor(private actions$: Actions, private router: Router,private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService,
    ) {}
  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    tap(() => this.router.navigate(['customers']))
  );
  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
    filter(([_, authenticated]) => !authenticated),
    tap(([action, _]) => {
      this.router.navigate([
        'externalRedirect',
        {
          externalUrl:
            this.mepCredentialService.logoutUrl +
            '?id_token_hint=' +
            (action as LogoutSuccess).payload.idToken +
            '&post_logout_redirect_uri=' +
            this.mepCredentialService.redirectUrl,
        },
      ]);
    })
  );
}

