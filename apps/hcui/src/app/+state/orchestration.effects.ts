import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected, AuthActionTypes, AuthFacade, CredentialService, CustomerActionTypes, CustomerSelected, LicenseActionTypes } from '@hcworkspace/persist';
import { EntitlementActionTypes } from '@hcworkspace/license';

@Injectable()
export class OrchestrationEffects {
  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.pipe(
    ofType(EstimatesActionTypes.EstimateSelected),
    filter(Boolean),
    tap((action: EstimateSelected) => this.router.navigate(['drawings'], { state: { from : 'estimates'} })) 
  );

  @Effect({ dispatch: false})
  navigateToEstimates$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerClaimAdded),
    tap((action:CustomerSelected) => this.router.navigate(['estimates']))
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

    @Effect(  {dispatch: false})
    entitlementLicenseError$ = this.actions$.pipe(
      ofType(EntitlementActionTypes.EntitlementLoadError),
      tap(() => this.router.navigate(['licenseError']))
    )

    @Effect(  {dispatch: false})
    licenseLoadError$ = this.actions$.pipe(
      ofType(LicenseActionTypes.LicenseLoadError),
      tap(() => this.router.navigate(['licenseError']))
    )


  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade, private credentialsService: CredentialService) {}
}
