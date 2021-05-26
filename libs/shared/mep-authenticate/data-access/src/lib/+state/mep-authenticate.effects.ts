import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { switchMap, mergeMap, filter, map, withLatestFrom } from 'rxjs/operators';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepAuthenticateState } from './mep-authenticate.reducer';
import { MepCredentialService } from '../services/mep-credential.service';
import { TokenParserService } from '../services/token-parser.service';

import {
  MepAuthenticateActionTypes,
  Logout,
  ClearToken,
  LogoutSuccess,
  GetSession,
  GetSessionError,
  SessionAcquired,
  Login,
  Authorize,
  LoginIsValid,
  SetToken,
} from './mep-authenticate.actions';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateEffects {
  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<MepAuthenticateState>,
    private mepCredentialService: MepCredentialService,
    private tokenParser: TokenParserService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) { }

  @Effect()
  authLogout$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.mepCredentialService.logout(action.payload)),
    filter((success) => success === true),
    withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
    mergeMap(([_, sessionToken]) => [new ClearToken(), new LogoutSuccess(sessionToken)])
  );

  @Effect()
  getSession$ = this.dataPersistence.pessimisticUpdate(MepAuthenticateActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      return this.mepCredentialService.isSessionValid().pipe(
        map((data) => {
          return new SessionAcquired();
        })
      );
    },
    onError: (action: GetSession, error) => {
      console.error('Error', error);
      return new GetSessionError(error);
    },
  });

  @Effect()
  authorize$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.Authorize),
    map((action: Authorize) => action.accessToken),
    switchMap((accessToken) => {
      return this.mepCredentialService.getSession(accessToken).pipe(
        filter(sessionResponse => Boolean(sessionResponse)),
        map((sessionResponse) => {
          const sessionToken = this.tokenParser.buildSessionToken(sessionResponse);
          return new SetToken(sessionToken);
        })
      );
    })
  );

  @Effect()
  login$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.Login),
    map((action: Login) => [action.code, action.productId]),
    withLatestFrom(this.mepAuthenticateFacade.validAuthentication$),
    switchMap(([[code, productId], isValid]) => {
      if (isValid) {
        return of(new LoginIsValid());
      }
      return this.mepCredentialService.loginAuthViaTpass(code, productId).pipe(
        map((sessionToken) => {
          return new SetToken(sessionToken);
        })
      );
    })
  );
}
