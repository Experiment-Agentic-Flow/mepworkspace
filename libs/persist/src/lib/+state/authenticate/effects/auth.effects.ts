import { AuthActionTypes, Logout, ClearToken, LogoutSuccess } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { switchMap, mergeMap, tap, filter } from "rxjs/operators";
import { CredentialService } from '../../../authenticate/services/credential.service';


@Injectable({
  providedIn: 'root'
})
export class AuthEffects {

    @Effect()
    authLogout$ = this.actions$
      .pipe(
        ofType(AuthActionTypes.LOG_OUT),
        switchMap((action: Logout) => this.credentialSerivce.logout(action.payload)),
        filter(success => success === true),
        mergeMap(() =>[new ClearToken(), new LogoutSuccess()]),
      );

    constructor(
        private actions$: Actions,
        private credentialSerivce: CredentialService
    ) { }
}
