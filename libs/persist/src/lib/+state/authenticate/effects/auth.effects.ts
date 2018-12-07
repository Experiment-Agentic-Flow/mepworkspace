import { AuthActionTypes } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions } from "@ngrx/effects";
import { map, switchMap, mergeMap } from "rxjs/operators";
import * as AuthActions from '../actions/actions';
import { CredentialService } from '../../../authenticate/services/credential.service';

@Injectable({
    providedIn: 'root'
  })
  
export class AuthEffects {

    @Effect()
    authLogout$ = this.actions$
      .ofType(AuthActions.AuthActionTypes.LOG_OUT)
      .pipe(
          map( (action: AuthActions.Logout) => action.payload ),
          switchMap(payload => this.credentialSerivce.logout(payload)),
          mergeMap( () => {
              window.location.href = this.credentialSerivce.logoutUrl;
              return [
                  {
                      type: AuthActionTypes.CLEAR_TOKEN
                  }
              ]
          } )
      );

    constructor(
        private actions$: Actions,
        private credentialSerivce: CredentialService
    ) { }
}
