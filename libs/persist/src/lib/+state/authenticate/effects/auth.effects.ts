import {
  AuthActionTypes,
  Logout,
  ClearToken,
  LogoutSuccess,
  GetSession,
  GetSessionError,
  SessionAcquired,
  SendGainsightInfo,
  Login,
  NavigateToEstimate,
  LoginIsValid,
  SetToken
} from '../actions/actions';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { switchMap, mergeMap, filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { DataPersistence } from '@nrwl/angular';
import { LICENSE_FEATURE_KEY, LicenseState } from '../../license/license.reducer';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { of } from 'rxjs';
import { GainsightUser, GainsightAccount, AptrinsicService } from '@hcworkspace/gainsight';
import {
  CUSTOMER_FEATURE_KEY,
  AUTH_FEATURE_KEY,
  AuthState,
  CustomerState
} from '@hcworkspace/data-models/estimate-models';
import { APPLICATION_SETTINGS_FEATURE_KEY, ApplicationSettingsState } from '@hcworkspace/application-settings';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AuthFacade } from '../auth.facade';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthEffects {
  @Effect()
  authLogout$ = this.actions$.pipe(
    ofType(AuthActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.credentialService.logout(action.payload)),
    filter(success => success === true),
    mergeMap(() => [new ClearToken(), new LogoutSuccess()])
  );

  @Effect()
  getSession$ = this.dataPersistence.pessimisticUpdate(AuthActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      const authState = { ...state[AUTH_FEATURE_KEY] };
      return this.credentialService.isSessionValid().pipe(
        map(data => {
          return new SessionAcquired();
        })
      );
    },
    onError: (action: GetSession, error) => {
      console.error('Error', error);
      return new GetSessionError(error);
    }
  });

  @Effect()
  gainSight$ = this.dataPersistence.fetch(AuthActionTypes.SendGainsightInfo, {
    run: (action: SendGainsightInfo, state: any) => {
      const authState: AuthState = { ...state[AUTH_FEATURE_KEY] };
      const licenseState: LicenseState = { ...state[LICENSE_FEATURE_KEY] };
      const customerState: CustomerState = { ...state[CUSTOMER_FEATURE_KEY] };
      const applicationSettingsState: ApplicationSettingsState = { ...state[APPLICATION_SETTINGS_FEATURE_KEY] };

      const userFields = new GainsightUser();
      userFields.id = authState.token.uuid;
      userFields.email = authState.token.email;
      userFields.lastName = authState.token.name;
      // don't have sign up date
      // userFields.plan = licenseState.license.productSku;
      userFields.subscriptionId = licenseState.license.productSku;
      userFields.RegionNameCustom = applicationSettingsState.companySettings.region;
      userFields.IndustrySettingCustom = applicationSettingsState.companySettings.industry;
      userFields.BrowserLanguage = this._getBrowserCultureLang();

      const accountFields = new GainsightAccount();
      accountFields.id = customerState.customer.accountId;
      accountFields.name = customerState.customer.accountName;
      accountFields.Program = customerState.customer.sku;

      this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
    },
    onError: (action: SendGainsightInfo, error) => {
      return new GetSessionError('gainsight error');
    }
  });

  @Effect({ dispatch: false })
  navigateToCustomer$ = this.actions$.pipe(
    ofType(AuthActionTypes.NavigateToCustomer),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  login$ = this.actions$.pipe(
    ofType(AuthActionTypes.Login),
    map((action: Login) => [action.code, action.productId]),
    withLatestFrom(this.authFacade.validAuthentication$),
    switchMap(([[code, productId], isValid]) => {
      if (isValid) {
        return of(new LoginIsValid());
      }
      return this.credentialService.loginAuthViaTpass(code, productId).pipe(
        map(sessionToken => {
          return new SetToken(sessionToken);
        })
      );
    })
  );

  @Effect({ dispatch: false })
  navigateToEstimate$ = this.actions$.pipe(
    ofType(AuthActionTypes.NavigateToEstimate),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  loginIsValid$ = this.actions$.pipe(
    ofType(AuthActionTypes.LoginIsValid),
    map(() => new NavigateToEstimate())
  );

  _getBrowserCultureLang = getBrowserCultureLang; // this assignment helpful in unit test

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialService: MepCredentialService,
    private aptrinsicService: AptrinsicService,
    private router: Router,
    private authFacade: AuthFacade
  ) { }
}
