import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected, AuthActionTypes, AuthFacade, LicenseActionTypes, LicenseSelected, CredentialService } from '@hcworkspace/persist';

@Injectable()
export class OrchestrationEffects {
  
  @Effect({ dispatch: false})
  loggedOut$ = this.actions$.pipe(
      ofType(AuthActionTypes.LOG_OUT_SUCCESS),
      switchMapTo(this.authFacade.isAuthenticated$),
      filter(authenticated => !authenticated),
      tap(() => {
          this.router.navigate(
            ['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]
          );
      })
    );

  constructor(
    private actions$: Actions, 
    private router: Router,
    private authFacade: AuthFacade, 
    private credentialsService: CredentialService) {}
}
