import { AuthActionTypes, Logout, ClearToken, LogoutSuccess, GetSession, GetSessionError, SessionAcquired } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { switchMap, mergeMap, filter, map } from "rxjs/operators";
import { CredentialService } from '../../../authenticate/services/credential.service';
import { DataPersistence } from '@nrwl/nx';
import { AuthState, AUTH_FEATURE_KEY } from '../reducers/auth.reducer';
import { GainsightUser, GainsightAccount } from '../models/gainsight-models';
import { LICENSE_FEATURE_KEY } from '../../license/license.reducer';
import { CUSTOMER_FEATURE_KEY } from '../../license/customer.reducer';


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
      const authState = { ...state[AUTH_FEATURE_KEY]};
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

      const authState = { ...state[AUTH_FEATURE_KEY]};
      const licenseState = {...state[LICENSE_FEATURE_KEY]};
      const customerState = {...state[CUSTOMER_FEATURE_KEY]};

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


  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialSerivce: CredentialService
  ) { }
}
