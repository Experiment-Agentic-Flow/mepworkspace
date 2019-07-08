import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo } from 'rxjs/operators'
import { EstimatesActionTypes, EstimateSelected, AuthActionTypes, AuthFacade, CredentialService, CustomerActionTypes, LicenseActionTypes } from '@hcworkspace/persist';
import { merge } from 'rxjs';

@Injectable()
export class OrchestrationEffects {

  @Effect({ dispatch: false })
  navigateToDrawings$ = merge(
    this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimateSelected),
      filter(Boolean),
      tap((action: EstimateSelected) => this.router.navigate(['drawings'], { state: { loadAction : 'estimate-selected'} }))),

      this.actions$.pipe(
        ofType(EstimatesActionTypes.EstimateCreated),
        filter(Boolean),
        tap((action: EstimateSelected) => this.router.navigate(['drawings'], { state: { loadAction : 'estimate-created'} }))),
  );

  @Effect({ dispatch: false})
  navigateToEstimates$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelected),
    tap(() => this.router.navigate(['estimates'], {state: { from: 'customers'}}  ))
  );

  @Effect({ dispatch: false})
  loggedOut$ = this.actions$.pipe(
      ofType(AuthActionTypes.LOG_OUT_SUCCESS),
      switchMapTo(this.authFacade.isAuthenticated$),
      filter(authenticated => !authenticated),
      tap(() => {
          this.router.navigate(['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]);
      })
    );

    @Effect(  {dispatch: false})
    licenseLoadError$ = this.actions$.pipe(
      ofType(LicenseActionTypes.LicenseLoadError),
      tap(() => this.router.navigate(['licenseError']))
    )

    @Effect(  {dispatch: false})
    customerLoadError$ = this.actions$.pipe(
      ofType(CustomerActionTypes.CustomerLoadError),
      tap(() => this.router.navigate(['licenseError']))
    )

    @Effect(  {dispatch: false})
    customerSelectError$ = this.actions$.pipe(
      ofType(CustomerActionTypes.CustomerSelectedError),
      tap(() => this.router.navigate(['licenseError']))
    )

    @Effect(  {dispatch: false})
    trialRequestSucess$ = this.actions$.pipe(
      ofType(LicenseActionTypes.TrialRequestSuccess),
      tap(() => this.router.navigate(['estimates']))
    )

    @Effect(  {dispatch: false})
    createTrialError$ = this.actions$.pipe(
      ofType(LicenseActionTypes.TrialRequestError),
      tap(() => this.router.navigate(['licenseError']))
    )


  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade, private credentialsService: CredentialService) {}
}
