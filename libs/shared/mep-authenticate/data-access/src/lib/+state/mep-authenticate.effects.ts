import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { switchMap, mergeMap, filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';
import { MepAuthenticateFacade } from './mep-authenticate.facade';
import { MepAuthenticateState } from './mep-authenticate.reducer';
import { MepCredentialService } from '../services/mep-credential.service';

import {
  MepAuthenticateActionTypes,
  Logout,
  ClearToken,
  LogoutSuccess,
  GetSession,
  GetSessionError,
  SessionAcquired,
  Login,
  NavigateToEstimate,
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
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  @Effect()
  authLogout$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT),
    switchMap((action: Logout) => this.mepCredentialService.logout(action.payload)),
    filter((success) => success === true),
    mergeMap(() => [new ClearToken(), new LogoutSuccess()])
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

  @Effect({ dispatch: false })
  navigateToCustomer$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.NavigateToCustomer),
    tap(() => {
      console.log('Navigate to customers page.')
      this.router.navigate(['customers']);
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

  @Effect({ dispatch: false })
  navigateToEstimate$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.NavigateToEstimate),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  loginIsValid$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LoginIsValid),
    map(() => new NavigateToEstimate())
  );
}
