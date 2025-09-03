import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { pessimisticUpdate } from '@ngrx/router-store/data-persistence';
import { from, lastValueFrom, Observable, of, timer } from 'rxjs';
import { catchError, concatMap, delay, filter, map, mergeMap, retry, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { MepCredentialService } from '../services/mep-credential.service';
import { TokenParserService } from '../services/token-parser.service';
import {
  AuthenticatedLogin,
  Authorize,
  ClearToken,
  DeleteLicense,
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
  TokenRefreshDelegatedSuccess,
  UpdateAccessToken,
  TokenRefreshDelegated,
} from './mep-authenticate.actions';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { SessionToken } from '../models/session-token.model';

@Injectable({
  providedIn: 'root',
})
export class MepAuthenticateEffects {
  private readonly TOKEN_REFRESH_RETRY_COUNT = 4; // Total attempts = 1 initial + 4 retries
  private readonly TOKEN_EXPIRY_THRESHOLD_MS = 5 * 60 * 1000; // Refresh token 5 minutes before it expires //TODOSS - revert back to 5 minutes
  private readonly TOKEN_REFRESH_RETRY_INTERVAL_MS = 1 * 60 * 1000; // Refresh token every 30 minutes
  private readonly TOKEN_POLLING_RETRY_INTERVAL_MS = 1 * 60 * 1000; // Polling interval to pick up the new token from state after another tab refreshed it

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
        console.log('MepAuthenticateEffects, Deleting session with token:', sessionToken);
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
            console.log('MepAuthenticateEffects, Authorize:', sessionResponse);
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
        console.log('MepAuthenticateEffects, updateAccessToken$', newAccessToken);
        const oldAccessToken = expiredToken.accessToken;
        return this.mepCredentialService.refreshAuthorizationSession(newAccessToken, oldAccessToken).pipe(
          filter((sessionResponse) => Boolean(sessionResponse)),
          map((sessionResponse) => {
            console.log('MepAuthenticateEffects, refreshAuthorizationSession:', sessionResponse);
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

  // For the current access token, this effect schedules the token refresh 5 minutes before the expiration time.
  // If there are multiple tabs open, only one will handle the refresh (since a refresh token can only be used once), while
  // the other tabs will wait for the token to be updated directly in the store.
  automaticTokenRefresh$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.SetToken,
        MepAuthenticateActionTypes.AuthenticatedLogin,
        MepAuthenticateActionTypes.TokenRefreshSuccess,
        MepAuthenticateActionTypes.TokenRefreshDelegatedSuccess
      ),
      map((action: SetToken | AuthenticatedLogin | TokenRefreshSuccess | TokenRefreshDelegatedSuccess) =>
        action instanceof TokenRefreshSuccess || action instanceof TokenRefreshDelegatedSuccess ? action.payload.refreshedToken : action.payload
      ),
      filter((sessionToken) => sessionToken && !!sessionToken.idToken),
      switchMap((sessionToken) => {
        console.log(`[${new Date().toISOString()}] Scheduling token refresh for:`, sessionToken);
        // Schedule a token refresh to occur 5 minutes before the token would expire
        // or immediately if there are fewer than 5 minutes remaining at this point
        const tokenExpiryTimeMs = new Date(sessionToken.expires).getTime() - new Date().getTime();
        const refreshTokenDelayMs = Math.max(0, tokenExpiryTimeMs - this.TOKEN_EXPIRY_THRESHOLD_MS);
        console.log(`[${new Date().toISOString()}] The token expiration time is:`, new Date(sessionToken.expires).toISOString());
        return of(sessionToken).pipe(delay(refreshTokenDelayMs));
      }),
      withLatestFrom(this.mepAuthenticateFacade.sessionToken$),
      switchMap(([expiringToken, currentTokenInStore]) => {
        console.log(`[${new Date().toISOString()}] Attempting to refresh token. Expiring token is:`, expiringToken);
        console.log(`[${new Date().toISOString()}] Current token in store is:`, currentTokenInStore);

        if (currentTokenInStore && new Date(currentTokenInStore.expires) > new Date(expiringToken.expires)) {
          // This rarely happens since all tabs will try to refresh the token at the same time.
          console.log(`[${new Date().toISOString()}] Aborting refresh: A newer token already exists in the store.`);
          return of(new TokenRefreshDelegatedSuccess({ refreshedToken: currentTokenInStore, expiredToken: expiringToken }));
        }

        console.log(`[${new Date().toISOString()}] Attempting to acquire token refresh lock...`);

        const releasePromise = this.handleTokenRefreshLock(expiringToken);

        console.log('releasePromise is:', releasePromise);
        
        // `from` converts the Promise from navigator.locks.request into an Observable.
        return from(releasePromise).pipe(
          switchMap(result => {
            console.log('switchMap result is:', result);

            // If the lock logic decided this tab is a follower, start the polling observable.
            if (result.type === MepAuthenticateActionTypes.TokenRefreshDelegated) {
              return this.createFollowerPollingObservable(result.expiringToken);
            }
            // Otherwise, the result is already the action from the leader's API call (TokenRefreshSuccess or TokenRefreshFailed).
            return of(result);
            //return of(new TokenRefreshFailed(expiringToken));
          }),
          catchError((err) => {
            // This catches errors if the lock request itself fails (e.g., in unsupported environments)
            console.error(`[${new Date().toISOString()}] Failed to acquire lock`, err);
            return of(new TokenRefreshFailed(expiringToken));
          })
        );
      })
    )
  );

    /**
   * Handles the logic for acquiring a lock and refreshing the token.
   * This method is called by the automaticTokenRefresh$ effect.
   * @param lock The lock object from navigator.locks.request.
   * @param expiringToken The token that is about to expire.
   * @returns A promise that resolves to a LockResult.
   */
  private async handleTokenRefreshLock(expiringToken: SessionToken) : Promise<TokenRefreshSuccess | TokenRefreshFailed | TokenRefreshDelegated> {
    return navigator.locks.request('TOKEN_REFRESH_LOCK', { ifAvailable: true }, async (lock) => {
      if (!lock) {
        console.log(`[${new Date().toISOString()}] Did not acquire lock because another tab holds it. This tab will now listen for an updated state.`);
        // Instead of returning an action, we return a sentinel value to be handled by the outer pipe.
        return new TokenRefreshDelegated(expiringToken); 
      }
      console.log(`[${new Date().toISOString()}] Lock acquired. This tab is now the leader.`);

      return await lastValueFrom( // Convert the Observable to a Promise to match the lock API
        this.mepCredentialService.refreshToken(expiringToken.accessToken).pipe(
          tap((refreshedToken) => console.log(`[${new Date().toISOString()}] Token refresh initiated.`, refreshedToken)),
          retry({
              count: this.TOKEN_REFRESH_RETRY_COUNT, // Total attempts = 1 initial + 4 retries
              delay: (error, retryCount) => {
                //console.warn(`[${new Date().toISOString()}] Token refresh attempt ${retryCount} failed. Retrying in 1 minute...`, error);
                console.log(`[${new Date().toISOString()}] Token refresh attempt ${retryCount} failed. Retrying in 1 minute...`, error);
                return timer(this.TOKEN_REFRESH_RETRY_INTERVAL_MS); // Wait for 1 minute before retrying
              }
            }),
          map(
            (newSessionToken) => {        
              // Nominal case for the leader tab            
              console.log(`[${new Date().toISOString()}] Token refreshed successfully:`, newSessionToken);
              //console.log(`[${new Date().toISOString()}] Expiration time:`, new Date(newSessionToken.expires).toISOString());
              return new TokenRefreshSuccess({ refreshedToken: newSessionToken, expiredToken: expiringToken })
            }
          ),
          catchError((error) => {
            console.error(`[${new Date().toISOString()}] Token refresh failed after all retries.`, error);
            // Dispatch a final failure action.
            return of(new TokenRefreshFailed(expiringToken));
          })
        )
      );
    });
  }


  // Helper function for the follower/polling logic.
  // This is needed to ensure that followers will still register for an automatic token refresh, since the previous leader tab can be closed.
  public createFollowerPollingObservable(expiringToken: SessionToken): Observable<TokenRefreshDelegatedSuccess | TokenRefreshFailed> {
    console.log(`[${new Date().toISOString()}] Starting follower polling for token expiring at:`, new Date(expiringToken.expires).toISOString());

    // The poller runs immediately, then every minute, up to the max retry count. Note that the new token will be available in the store
    // right away after the leader tab refreshes it and can be used for API calls. This one minute interval represents the time until
    // this tab will register itself for the next token refresh.
    return timer(0, this.TOKEN_POLLING_RETRY_INTERVAL_MS).pipe(
      tap(() => console.log(`[${new Date().toISOString()}] Follower polling tick`)),
      take(1 + this.TOKEN_REFRESH_RETRY_COUNT), // 1 initial check + retries
      concatMap((attemptIndex) =>
        this.mepAuthenticateFacade.sessionToken$.pipe( // For each try, get the current token from the store
          tap((currentTokenInStore) => console.log(`[${new Date().toISOString()}] Tap follower current token in store: `, currentTokenInStore)),
          take(1),
          map((currentTokenInStore) => {
            if (currentTokenInStore && new Date(currentTokenInStore.expires) > new Date(expiringToken.expires)) {
              // A newer token has appeared in the store.
              console.log(`[${new Date().toISOString()}] Delegated poll SUCCESS on attempt #${attemptIndex + 1}. New token confirmed.`);
              return new TokenRefreshDelegatedSuccess({ refreshedToken: currentTokenInStore, expiredToken: expiringToken });
            }

            // All attempts are exhausted, the token refresh was probably not successful in the leader tab or it was not synchronized in the store.
            if (attemptIndex >= this.TOKEN_REFRESH_RETRY_COUNT) {
              console.error(`[${new Date().toISOString()}] Delegated poll FAILED. Token was not refreshed after all attempts.`);
              return new TokenRefreshFailed(expiringToken);
            }
            
            // Token not yet refreshed. It usually picks it up on the second try.
            console.log(`[${new Date().toISOString()}] Delegated poll attempt #${attemptIndex + 1} found no new token. Will check again in 1 minute.`);
            return null; // Return null to be filtered out, allowing the polling to continue.
          })
        )
      ),
      // Filter out the nulls (retries) and only let success or final failure pass through.
      filter(action => action !== null),
      // Ensure the stream completes after the first success or final failure.
      take(1) 
    );
  }
}
