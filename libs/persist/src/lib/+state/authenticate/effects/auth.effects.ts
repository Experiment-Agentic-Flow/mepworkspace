import { AuthActionTypes, Logout, ClearToken, LogoutSuccess } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { map, switchMap, mergeMap, tap, filter, switchMapTo } from "rxjs/operators";
import * as AuthActions from '../actions/actions';
import { CredentialService } from '../../../authenticate/services/credential.service';
import { AuthFacade } from '../auth.facade';
import { Router } from '@angular/router';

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
