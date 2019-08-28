import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map } from 'rxjs/operators';
import { EstimatesActionTypes, AuthActionTypes, AuthFacade, CredentialService, CustomerActionTypes, LicenseActionTypes, LoadEstimate, CloseoutActionTypes } from '@hcworkspace/persist';
import { Action } from '@ngrx/store';
import { SummaryActionTypes, ApplyPricingUpdateSuccess } from '@hcworkspace/summary';

@Injectable()
export class OrchestrationEffects {

  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.pipe(
    filter((action: Action) => action.type === EstimatesActionTypes.EstimateSelected || action.type === EstimatesActionTypes.EstimateCreated),
    tap((action: Action) => {
      this.router.navigate(['drawings'], { state: { waitForResolver: action.type !== EstimatesActionTypes.EstimateCreated } })
    })
  );

  @Effect({ dispatch: false })
  navigateToEstimates$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelected),
    tap(() => this.router.navigate(['estimates'], { state: { from: 'customers' } }))
  );

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(AuthActionTypes.LOG_OUT_SUCCESS),
    switchMapTo(this.authFacade.isAuthenticated$),
    filter(authenticated => !authenticated),
    tap(() => {
      this.router.navigate(['externalRedirect', { externalUrl: this.credentialsService.logoutUrl }]);
    })
  );

  @Effect({ dispatch: false })
  licenseLoadError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseLoadError),
    tap(() => this.router.navigate(['licenseError']))
  )

  @Effect({ dispatch: false })
  customerLoadError$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerLoadError),
    tap(() => this.router.navigate(['licenseError']))
  )

  @Effect({ dispatch: false })
  customerSelectError$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelectedError),
    tap(() => this.router.navigate(['licenseError']))
  )

  @Effect({ dispatch: false })
  trialRequestSucess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestSuccess),
    tap(() => this.router.navigate(['estimates']))
  )

  @Effect({ dispatch: false })
  createTrialError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestError),
    tap(() => {
      this.router.navigate(['licenseError']),
        window.open('https://ecom-prd.trimblepaas.com/cart/#/anonymous/checkoutsteps/cart', '_blank');
    })
  )


   //please keep
  // @Effect(  {dispatch: false})
  // createTrialError$ = this.actions$.pipe(
  //   ofType(LicenseActionTypes.TrialRequestError),
  //   tap(() => this.router.navigate(['licenseError']))
  // )

  @Effect({ dispatch: false })
  apiError$ = this.actions$.pipe(
    //ofType(CloseoutActionTypes.CreateEquipmentPayloadModelSaveError),
   ofType(CloseoutActionTypes.ApiError),
    tap((errorString: any) => {
      this.navigateApiError(errorString);
    })
  )

  @Effect()
  priceUpdateApplied$ = this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => new LoadEstimate(action.payload)))

 
  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade, private credentialsService: CredentialService) { }

   navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    //   console.log("errorInEffect: "+JSON.stringify(x));
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
