import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { AdminAssistPortalRoutes } from "@hcworkspace/admin-assist-portal/settings/admin-assist-portal-routes";
import { GetSession, MepAuthenticateActionTypes } from "@hcworkspace/shared-platform-mep-authenticate-data-access";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { map, tap } from "rxjs";

@Injectable()
export class LoginOrchestrationEffects { 
  constructor(
    private actions$: Actions,
    private router: Router
  ) {}
 
  navigateToHomePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        MepAuthenticateActionTypes.LoginIsValid,
        MepAuthenticateActionTypes.AuthenticatedLogin,
        MepAuthenticateActionTypes.SessionAcquired
      ),
      tap(() => this.router.navigate([AdminAssistPortalRoutes.home]))
    ),
    { dispatch: false } 
  );
 
  getSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(MepAuthenticateActionTypes.SetToken),
      map(() => new GetSession())
    )
  );
}