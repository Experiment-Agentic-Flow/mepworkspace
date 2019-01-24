import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected, AuthActionTypes, AuthFacade, PersistConfig, CredentialService } from '@hcworkspace/persist';
import { LicenseActionTypes, LicenseSelected } from '@hcworkspace/license';

@Injectable()
export class OrchestrationEffects {
  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.ofType(EstimatesActionTypes.EstimateSelected).pipe(
    filter(Boolean),
    tap((action: EstimateSelected) => this.router.navigate(['drawings'], { fragment: '_' })) // TODO: use state parameter for NavigationExtras when using Angular >=7.2 to avoid url change issue
  );

  @Effect({ dispatch: false})
  navigateToEstimates$ = this.actions$.ofType(LicenseActionTypes.LicenseSelected).pipe(
    filter(Boolean),
    tap((action:LicenseSelected) => this.router.navigate(['estimates']))
  );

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

  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade, private credentialsService: CredentialService) {}
}
