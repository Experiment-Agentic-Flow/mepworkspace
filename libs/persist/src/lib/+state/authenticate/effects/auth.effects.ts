import { AuthActionTypes, Logout, ClearToken, LogoutSuccess, GetSession, GetSessionError, SessionAcquired } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { switchMap, mergeMap, filter, map } from "rxjs/operators";
import { CredentialService } from '../../../authenticate/services/credential.service';
import { DataPersistence } from '@nrwl/nx';
import { AuthState } from '../reducers/auth.reducer';
import { GainsightUser, GainsightAccount } from '../models/gainsight-models';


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
    run: (action: GetSession, state: AuthState) => {
      return this.credentialSerivce.isSessionValid(state.accessToken).pipe(map(data => {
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
      const userFields = new GainsightUser();
      userFields.id = state.auth.token.uuid;
      userFields.email = state.auth.token.email;
      userFields.lastName = state.auth.token.name;
      // don't have sign up date
      userFields.plan = state.license.license.productSku;

      const accountFields = new GainsightAccount();
      accountFields.id = state.customer.customer.accountId;
      accountFields.name = state.customer.customer.accountName;
      accountFields.Program = state.customer.customer.sku;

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
