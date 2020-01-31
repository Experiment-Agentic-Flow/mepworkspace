import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map, combineLatest } from 'rxjs/operators';
import { EstimatesActionTypes, AuthActionTypes, AuthFacade, CustomerActionTypes, LicenseActionTypes, LoadEstimate, 
         CloseoutActionTypes, TakeoffActionTypes, LicenseFacade } from '@hcworkspace/persist';
import { SummaryActionTypes, ApplyPricingUpdateSuccess } from '@hcworkspace/summary';
import { environment } from '../../environments/environment';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';


@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade, 
    private credentialsService: MepCredentialService,
    private licenseFacade: LicenseFacade) { }


  @Effect({ dispatch: false })
  navigateToDrawings$ = this.actions$.pipe(
    combineLatest(this.licenseFacade.featureScheduleItems$),
    filter(([action, _]) => action.type === EstimatesActionTypes.EstimateSelected),
    tap(([action, scheduleItemsFeatureFlag]) => {
      if (scheduleItemsFeatureFlag){
        this.router.navigate(['estimate-setup/drawings'], { state: { waitForResolver: false } })
      }
      else{
        this.router.navigate(['drawings'], { state: { waitForResolver: false } })
      }
    })   
  );

  @Effect({ dispatch: false })
  navigateToEstimateSetup$ = this.actions$.pipe(
    combineLatest(this.licenseFacade.featureScheduleItems$),
    filter(([action, _]) => action.type === EstimatesActionTypes.EstimateCreated),
    tap(([action, scheduleItemsFeatureFlag]) => {
      if (scheduleItemsFeatureFlag){
        this.router.navigate(['estimate-setup/drawings'], { state: { waitForResolver: false } })
      }
      else{
        this.router.navigate(['drawings'], { state: { waitForResolver: false } })
      }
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
      window.open(environment.trimbleEcom, '_blank');
    })
  )

  @Effect({ dispatch: false })
  apiError$ = this.actions$.pipe(
    ofType(CloseoutActionTypes.ApiErrorCloseout,EstimatesActionTypes.ApiErrorEstimates,TakeoffActionTypes.ApiErrorTakeoff),
    combineLatest(this.authFacade.isAuthenticated$),
    filter(([action, authed]) => authed == true),
    tap(([errorString, auth] : [any, boolean]) => {
      this.navigateApiError(errorString);
    })
  )


  @Effect()
  priceUpdateApplied$ = this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => new LoadEstimate(action.payload)))

 
 
   navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
