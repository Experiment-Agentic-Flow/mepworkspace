import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { GetSession, MepAuthenticateActionTypes, MepAuthenticateFacade } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, of, switchMap, tap } from "rxjs";
import { LoadUserProfile, LoadUserProfileFailure, LoadUserProfileSuccess, LoginOrchestrationActionTypes } from "./login-orchestration.actions";
import { AdminAssistService } from "../../services/admin-assist.service";

@Injectable()
export class LoginOrchestrationEffects { 
  constructor(
    private router: Router,
    private actions$: Actions,
    private adminAssistService: AdminAssistService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {}

  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      map(() => new GetSession())
    )
  );
 
  checkIfUserIsInternal$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.LoginIsValid,
        MepAuthenticateActionTypes.AuthenticatedLogin,
        MepAuthenticateActionTypes.SessionAcquired
      ),
      map(() => new LoadUserProfile())
    )
  );

  loadUserProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoginOrchestrationActionTypes.LoadUserProfile),
      switchMap((_) => {
        return this.adminAssistService.getInternalMe().pipe(
          map((userProfile) => {
            return new LoadUserProfileSuccess(userProfile);
          }),
          catchError((error) => {
            console.error('User Profile Load Error', error);
            return of(new LoadUserProfileFailure(error));
          })
        );
      })
    )
  );

  navigateToHomePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LoginOrchestrationActionTypes.LoadUserProfileSuccess),
      tap(() => {
        this.router.navigate([AdminAssistPortalRoutes.Home]);
        localStorage.setItem('isInternalUser', JSON.stringify(true));
      })
    ),
    { dispatch: false } 
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.GetSessionError,
        LoginOrchestrationActionTypes.LoadUserProfileFailure
      ),
      tap(() => {
        this.mepAuthenticateFacade.logout(AdminAssistPortalRoutes.Transition);
        localStorage.setItem('isInternalUser', JSON.stringify(false));
      })
    ),
    { dispatch: false } 
  );
}