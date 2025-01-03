import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { pessimisticUpdate } from '@ngrx/router-store/data-persistence';
import { of, throwError } from 'rxjs';
import { catchError, delay, filter, map, mergeMap, retryWhen, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { MepCredentialService } from '../services/mep-credential.service';
import { TokenParserService } from '../services/token-parser.service';
import {
  AuthenticatedLogin,
  Authorize,
  ClearToken,
  DeleteLicense,
  DeleteSession,
  DeleteSessionError,
  GetSession,
  GetSessionError,
  Login,
  LoginIsValid,
  LogoutProcessing,
  LogoutSuccess,
  MepAuthenticateActionTypes,
  SessionAcquired,
  SessionDeleted,
  SetToken,
  TokenRefreshFailed,
  TokenRefreshSuccess,
  UpdateAccessToken,
} from './mep-authenticate.actions';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepAuthenticateState } from './mep-authenticate.reducer';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepCredentialService: MepCredentialService,
    private tokenParser: TokenParserService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  navigateToLogout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.Logout),
      tap(() => {
        this.router.navigate(['logout']);
      }),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      mergeMap(([_, sessionToken]) => of(new LogoutProcessing(sessionToken.uuid)))
    )
  );

  authLogout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.LogoutProcessing),
      switchMap((action: LogoutProcessing) => this.mepCredentialService.logout(action.payload)),
      filter((success) => success === true),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      mergeMap(([_, sessionToken]) => [new DeleteLicense(), new ClearToken(), new LogoutSuccess(sessionToken)])
    )
  );

  loggedOut$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(MepAuthenticateActionTypes.LogoutSuccess),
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
      ),
    { dispatch: false }
  );

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.GetSession),
      pessimisticUpdate({
        run: (action: GetSession) =>
          this.mepCredentialService.isSessionValid().pipe(map((data) => new SessionAcquired())),
        onError: (action: GetSession, error) => new GetSessionError(error),
      })
    )
  );

  deleteSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.DeleteSession),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([action, sessionToken]) => {
        return this.mepCredentialService.deleteSession(sessionToken.accessToken).pipe(
          map(() => new SessionDeleted()),
          catchError((err) => of(new DeleteSessionError()))
        )    
      })
    )    
  );

  authorize$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.Authorize),
      map((action: Authorize) => action.accessToken),
      switchMap((accessToken) =>
        this.mepCredentialService.getSession(accessToken).pipe(
          filter((sessionResponse) => Boolean(sessionResponse)),
          map((sessionResponse) => {
            const sessionToken = this.tokenParser.buildSessionToken(sessionResponse);
            return new SetToken(sessionToken);
          })
        )
      )
    )
  );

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

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.Login),
      map((action: Login) => [action.code, action.productId]),
      withLatestFrom(this.mepAuthenticateFacade.validAuthentication$),
      switchMap(([[code, productId], isValid]) => {
        if (isValid) {
          return of(new LoginIsValid());
        }
        return this.mepCredentialService
          .loginAuthViaTpaas(code, productId)
          .pipe(map((sessionToken) => new SetToken(sessionToken)));
      })
    )
  );

  automaticTokenRefresh$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.SetToken,
        MepAuthenticateActionTypes.AuthenticatedLogin,
        MepAuthenticateActionTypes.TokenRefreshSuccess
      ),
      map((action: SetToken | AuthenticatedLogin | TokenRefreshSuccess) =>
        action instanceof TokenRefreshSuccess ? action.payload.refreshedToken : action.payload
      ),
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
      switchMap((expiringToken) =>
        this.mepCredentialService.refreshToken(expiringToken.accessToken).pipe(
          map(
            (newSessionToken) =>
              new TokenRefreshSuccess({ refreshedToken: newSessionToken, expiredToken: expiringToken })
          ),
          retryWhen((errors) =>
            // Retry for a maximum of 5 times with a minute delay between each attempt.
            errors.pipe(
              mergeMap((error, index) => (index < 4 ? of(error) : throwError(error))),
              delay(60 * 1000)
            )
          ),
          catchError(() => of(new TokenRefreshFailed(expiringToken)))
        )
      )
    )
  );
}
