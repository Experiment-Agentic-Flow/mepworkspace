import { Injectable } from '@angular/core';
import { of, throwError } from 'rxjs';
import { switchMap, mergeMap, filter, map, withLatestFrom, catchError, delay, retryWhen } from 'rxjs/operators';
import { createEffect, Actions, ofType } from '@ngrx/effects';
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
  UpdateAccessToken,
  LoginIsValid,
  SetToken,
  TokenRefreshSuccess,
  TokenRefreshFailed,
  AuthenticatedLogin,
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
  ) {}

  authLogout$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.mepCredentialService.logout(action.payload)),
    filter((success) => success === true),
    withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
    mergeMap(([_, sessionToken]) => [new ClearToken(), new LogoutSuccess(sessionToken)])
  ));

  getSession$ = createEffect(() => this.dataPersistence.pessimisticUpdate(MepAuthenticateActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      return this.mepCredentialService.isSessionValid().pipe(
        map((data) => {
          return new SessionAcquired();
        })
      );
    },
    onError: (action: GetSession, error) => {
      return new GetSessionError(error);
    },
  }));

  authorize$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.Authorize),
    map((action: Authorize) => action.accessToken),
    switchMap((accessToken) => {
      return this.mepCredentialService.getSession(accessToken).pipe(
        filter((sessionResponse) => Boolean(sessionResponse)),
        map((sessionResponse) => {
          const sessionToken = this.tokenParser.buildSessionToken(sessionResponse);
          return new SetToken(sessionToken);
        })
      );
    })
  ));

  updateAccessToken$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.UpdateAccessToken),
      map((action: UpdateAccessToken) => action.accessToken),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([newAccessToken, expiredToken]) => {
        const oldAccessToken = expiredToken.accessToken;
        return this.mepCredentialService.refreshAuthorizationSession(newAccessToken, oldAccessToken).pipe(
          filter((sessionResponse) => Boolean(sessionResponse)),
          map((sessionResponse) => {
            const refreshedToken = this.tokenParser.buildSessionToken(sessionResponse);
            return new TokenRefreshSuccess({ refreshedToken, expiredToken });
          })
        );
      })
    )
  );

  login$ = createEffect(() => this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.Login),
    map((action: Login) => [action.code, action.productId]),
    withLatestFrom(this.mepAuthenticateFacade.validAuthentication$),
    switchMap(([[code, productId], isValid]) => {
      if (isValid) {
        return of(new LoginIsValid());
      }
      return this.mepCredentialService.loginAuthViaTpaas(code, productId).pipe(
        map((sessionToken) => {
          return new SetToken(sessionToken);
        })
      );
    })
  ));

  automaticTokenRefresh$ = createEffect(() => this.actions$.pipe(
    ofType(
      MepAuthenticateActionTypes.SetToken,
      MepAuthenticateActionTypes.AuthenticatedLogin,
      MepAuthenticateActionTypes.TokenRefreshSuccess
    ),
    map((action: SetToken | AuthenticatedLogin | TokenRefreshSuccess) => {
      return action instanceof TokenRefreshSuccess ? action.payload.refreshedToken : action.payload;
    }),
    filter((sessionToken) => sessionToken && !!sessionToken.idToken),
    switchMap((sessionToken) => {
      // Schedule a token refresh to occur 5 minutes before the token would expire
      // or immediately if there are fewer than 5 minutes remaining at this point
      const expiryThresholdMins = 5;
      const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
      const tokenExpiryTimeMs = new Date(sessionToken.expires).getTime() - new Date().getTime();
      const refreshTokenDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
      return of(sessionToken).pipe(delay(refreshTokenDelayMs));
    }),
    switchMap((expiringToken) => {
      return this.mepCredentialService.refreshToken(expiringToken.accessToken).pipe(
        map(
          (newSessionToken) => new TokenRefreshSuccess({ refreshedToken: newSessionToken, expiredToken: expiringToken })
        ),
        retryWhen((errors) => {
          // Retry for a maximum of 5 times with a minute delay between each attempt.
          return errors.pipe(
            mergeMap((error, index) => (index < 4 ? of(error) : throwError(error))),
            delay(60 * 1000)
          );
        }),
        catchError(() => {
          return of(new TokenRefreshFailed(expiringToken));
        })
      );
    })
  ));
}
