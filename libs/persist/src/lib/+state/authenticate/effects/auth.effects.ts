import { AuthActionTypes, Logout, ClearToken, LogoutSuccess, GetSession, GetSessionError, SessionAcquired, AuthenticateMcaaToken, SaveMcaaDetails, FailedMcaaAuthentication, ExpireMcaaToken } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { switchMap, mergeMap, filter, map, catchError, take, switchMapTo } from "rxjs/operators";
import { CredentialService } from '../../../authenticate/services/credential.service';
import { DataPersistence } from '@nrwl/nx';
import { AuthState, AUTH_FEATURE_KEY } from '../reducers/auth.reducer';
import { GainsightUser, GainsightAccount } from '../models/gainsight-models';
import { LICENSE_FEATURE_KEY } from '../../license/license.reducer';
import { CUSTOMER_FEATURE_KEY } from '../../license/customer.reducer';
import { McaaAuthService } from 'libs/authenticate/src/lib/services/mcaa-auth.service';
import { ToastService } from '@hcworkspace/utils-common';
import { of } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { LicenseActionTypes } from '../../license/license.actions';
import { LicenseFacade } from '../../license/license.facade';
import { Store } from '@ngrx/store';
import { authQuery } from '../auth.selectors';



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
      mergeMap(() => [new ClearToken(), new LogoutSuccess()]),
    );

  @Effect()
  getSession$ = this.dataPersistence.pessimisticUpdate(AuthActionTypes.GetSession, {
    run: (action: GetSession, state: any) => {
      const authState = { ...state[AUTH_FEATURE_KEY] };
      return this.credentialSerivce.isSessionValid(authState.accessToken).pipe(map(data => {
        return new SessionAcquired();
      }));
    },
    onError: (action: GetSession, error) => {
      console.error('Error', error);
      return new GetSessionError(error);
    }
  });

  @Effect()
  gainSight$ = this.dataPersistence.fetch(AuthActionTypes.SessionAcquired, {
    run: (action: SessionAcquired, state: any) => {
      const authState = { ...state[AUTH_FEATURE_KEY] };
      const licenseState = { ...state[LICENSE_FEATURE_KEY] };
      const customerState = { ...state[CUSTOMER_FEATURE_KEY] };

      const userFields = new GainsightUser();
      userFields.id = authState.token.uuid;
      userFields.email = authState.token.email;
      userFields.lastName = authState.token.name;
      // don't have sign up date
      // userFields.plan = licenseState.license.productSku;
      userFields.subscriptionId = licenseState.license.productSku;

      const accountFields = new GainsightAccount();
      accountFields.id = customerState.customer.accountId;
      accountFields.name = customerState.customer.accountName;
      accountFields.Program = customerState.customer.sku;

      window['aptrinsic']("identify", userFields, accountFields);
    },
    onError: (action: SessionAcquired, error) => {
      return new GetSessionError('gainsight error');
    }
  });

  @Effect()
  featureFlagsSet$ = this.actions$
    .pipe(
      ofType(LicenseActionTypes.FeatureFlagSuccess),
      switchMapTo(this.licenseFacade.featureMCAALabor$),
      filter(flag => flag === true),
      switchMapTo(this.store.select(authQuery.getMcaaAuthDetails)),
      take(1),
      switchMap((existingMcaaAuthDetails) => {   
        const mcaaAuthDetailsAsCookieString = this.cookieService.get('MEPMcaa');

        if (mcaaAuthDetailsAsCookieString) {
          const mcaaAuthDetails = JSON.parse(mcaaAuthDetailsAsCookieString);

          if (mcaaAuthDetails) {
            return this.isTokenValid$(mcaaAuthDetails,existingMcaaAuthDetails,true);
          }
  
        }
      
      }));

  @Effect()
  authenticateMcaaToken$ = this.actions$
    .pipe(
      ofType(AuthActionTypes.AuthenticateMcaaToken),
      switchMap((action: AuthenticateMcaaToken) => {
        return this.isTokenValid$(action.mcaaAuthDetails,action.existingMcaaAuthDetails,action.isAuthenticationCheck);
      }));

     
     
  isTokenValid$ = (mcaaAuthDetails,existingMcaaAuthDetails ,isAuthenticationCheck ) => {
    return this.mcaaAuthService.isTokenValid(mcaaAuthDetails.mcaaToken).pipe(
    map(result => {
      const linkDate = mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date();
      if (result === true) {
        this.setMcaaAuthCookie(mcaaAuthDetails.mcaaToken, linkDate, false);
        return new SaveMcaaDetails({
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: linkDate,
          mcaaTokenExpired: false
        });
      }

      if (isAuthenticationCheck) {
        //Can assume the token has expired
        this.setMcaaAuthCookie(mcaaAuthDetails.mcaaToken, linkDate, true);
        return new ExpireMcaaToken({
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: linkDate,
          mcaaTokenExpired: true
        });
      }
      else {
        return new FailedMcaaAuthentication(existingMcaaAuthDetails);
      }
    }),
      catchError(_ => {
        // this.toastService.error('An error has occurred during MCAA authentication.');
        // return of(new FailedMcaaAuthentication(action.existingMcaaAuthDetails));
        // HON-2040 MW 01/10/19 : [MCAA] Backstop for WebLem service unavailability
        //                        The commented lines above can be reinstated once MCAA services are stabilised.
        const linkDate = mcaaAuthDetails.mcaaLinkDate ? mcaaAuthDetails.mcaaLinkDate : new Date();
        this.setMcaaAuthCookie(mcaaAuthDetails.mcaaToken, linkDate, false);
        return of(new SaveMcaaDetails({
          mcaaToken: mcaaAuthDetails.mcaaToken,
          mcaaLinkDate: linkDate,
          mcaaTokenExpired: false
        }));
      })
    );
  }

  setMcaaAuthCookie(mcaaToken, mcaaLinkDate, mcaaTokenExpired) {
    const mcaaAuthDetails = {
      mcaaToken: mcaaToken,
      mcaaLinkDate: mcaaLinkDate,
      mcaaTokenExpired: mcaaTokenExpired
    }

    this.cookieService.set('MEPMcaa', JSON.stringify(mcaaAuthDetails), 90);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialSerivce: CredentialService,
    private mcaaAuthService: McaaAuthService,
    private toastService: ToastService,
    private cookieService: CookieService,
    private licenseFacade: LicenseFacade,
    private store: Store<{ auth: AuthState }>
  ) { }
}