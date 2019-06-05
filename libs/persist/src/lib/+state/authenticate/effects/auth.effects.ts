import { AuthActionTypes, Logout, ClearToken, LogoutSuccess, GetSession, GetSessionError, SessionAcquired } from '../actions/actions';
import { Injectable } from "@angular/core";
import { Effect, Actions, ofType } from "@ngrx/effects";
import { switchMap, mergeMap, filter, map } from "rxjs/operators";
import { CredentialService } from '../../../authenticate/services/credential.service';
import { DataPersistence } from '@nrwl/nx';
import { AuthState } from '../reducers/auth.reducer';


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


  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<AuthState>,
    private credentialSerivce: CredentialService
  ) { }
}
