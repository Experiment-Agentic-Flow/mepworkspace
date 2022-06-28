import {
  AuthActionTypes,
  Logout,
  ClearToken,
  LogoutSuccess,
  GetSession,
  GetSessionError,
  SessionAcquired,
  SendGainsightInfo,
  TokenRefresh,
  TokenRefreshFailed,
} from '../actions/actions';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, mergeMap, filter, map, catchError, delay, retryWhen } from 'rxjs/operators';
import { DataPersistence } from '@nrwl/angular';
import { MepCredentialService } from 'libs/ecui/mepauthenticate/src/lib/services/credential.service';
import { of, throwError } from 'rxjs';
import { GainsightUser, GainsightAccount, AptrinsicService } from '@hcworkspace/ecui/gainsight';
import {
  APPLICATION_SETTINGS_FEATURE_KEY,
  ApplicationSettingsState,
} from 'libs/application-settings/src/lib/+state/application-settings.reducer';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AUTH_FEATURE_KEY } from '../reducers/auth.reducer';
import { AuthState } from '../../../models/authstate.model';
import { CustomerState, CUSTOMER_FEATURE_KEY } from '@hcworkspace/ecui/application-settings';

@Injectable({
  providedIn: 'root',
})
export class AuthEffects {
  authLogout$ = createEffect(() => this.actions$.pipe(
    ofType(AuthActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.credentialSerivce.logout(action.payload)),
    filter((success) => success === true),
    mergeMap(() => [new ClearToken(), new LogoutSuccess()])
  ));

  getSession$ = createEffect(() => this.dataPersistence.pessimisticUpdate(AuthActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      const authState = { ...state[AUTH_FEATURE_KEY] };
      return this.credentialSerivce.isSessionValid().pipe(
        map((data) => {
          return new SessionAcquired();
        })
      );
    },
    onError: (action: GetSession, error) => {
      console.error('Error', error);
      return new GetSessionError(error);
    },
  }));

  gainSight$ = createEffect(() => this.dataPersistence.fetch(AuthActionTypes.SendGainsightInfo, {
    run: (action: SendGainsightInfo, state: any) => {
      const authState: AuthState = { ...state[AUTH_FEATURE_KEY] };
      const customerState: CustomerState = { ...state[CUSTOMER_FEATURE_KEY] };
      const applicationSettingsState: ApplicationSettingsState = { ...state[APPLICATION_SETTINGS_FEATURE_KEY] };

      const userFields = new GainsightUser();
      userFields.id = authState.token.uuid;
      userFields.email = authState.token.email;
      userFields.lastName = authState.token.name;
      userFields.BrowserLanguage = this._getBrowserCultureLang();

      const accountFields = new GainsightAccount();
      accountFields.id = customerState.customer.accountId;
      accountFields.name = customerState.customer.accountName;
      accountFields.Program = customerState.customer.sku;

      this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
    },
    onError: (action: SendGainsightInfo, error) => {
      return new GetSessionError('gainsight error');
    },
  }));

  automaticTokenRefresh$ = createEffect(() => this.actions$.pipe(
    ofType(AuthActionTypes.SetToken, AuthActionTypes.AuthenticatedLogin),
    map((action: any) => action.payload),
    filter((sessionToken) => sessionToken && !!sessionToken.idToken),
    switchMap((sessionToken) => {
      // Queue a token refresh for when the token has 5 minutes expiry time remaining,
      // or refresh immediately if there are fewer than 5 minutes remaining.
      const expiryThresholdMins = 5;
      const expiryThresholdMs = expiryThresholdMins * 60 * 1000;
      const tokenExpiryTimeMs = new Date(sessionToken.expires).getTime() - new Date().getTime();
      const refreshTokenDelayMs = Math.max(0, tokenExpiryTimeMs - expiryThresholdMs);
      return of(sessionToken).pipe(delay(refreshTokenDelayMs));
    }),
    switchMap((expiringToken) => {
      return this.credentialSerivce.refreshToken(expiringToken.accessToken).pipe(
        map((newSessionToken) => new TokenRefresh(newSessionToken)),
        retryWhen((errors) => {
          // Retry for a maximum of 5 times with a minute delay between each attempt.
          return errors.pipe(
            mergeMap((error, index) => (index < 4 ? of(error) : throwError(error))),
            delay(60 * 1000)
          );
        }),
        catchError(() => of(new TokenRefreshFailed(expiringToken)))
      );
    })
  ));

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialSerivce: MepCredentialService,
    private aptrinsicService: AptrinsicService
  ) {}
}
