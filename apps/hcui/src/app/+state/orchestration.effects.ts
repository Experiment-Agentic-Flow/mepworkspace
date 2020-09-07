import { Injectable } from '@angular/core';
import { Effect, Actions, ofType, createEffect } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map, combineLatest, switchMap } from 'rxjs/operators';
import { AuthActionTypes, AuthFacade, CustomerActionTypes, LicenseActionTypes, LicenseFacade, SendGainsightInfo } from '@hcworkspace/persist';
import { EstimatesActionTypes, LoadEstimate } from '@hcworkspace/hcui/estimates/data-access';
import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { SummaryActionTypes, ApplyPricingUpdateSuccess } from '@hcworkspace/summary';
import { environment } from '../../environments/environment';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { TakeoffActionTypes, CollapseTicksheetPanel, TakeoffSetCustomSize } from '@hcworkspace/takeoff';
import { of } from 'rxjs';
import { AppSettingsActionTypes } from '@hcworkspace/application-settings';
import { PicklistsActionTypes, CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts } from '@hcworkspace/contacts/data-access';


@Injectable()
export class OrchestrationEffects {
  constructor(private actions$: Actions, private router: Router,
    private authFacade: AuthFacade,
    private credentialsService: MepCredentialService,
    private licenseFacade: LicenseFacade) { }


    @Effect()
    navigateFromEstimateSelectedToDrawings$ = this.actions$.pipe(
      ofType(EstimatesActionTypes.EstimateSelected),
      switchMap(() => {
        return of(new CollapseTicksheetPanel(false));
      }),
      tap(() => {
        this.router.navigate(['drawings'], { state: { waitForResolver: true } });
      })
    );


  @Effect({ dispatch: false })
  navigateToEstimateSetup$ = this.actions$.pipe(

    filter((action) => action.type === EstimatesActionTypes.EstimateCreated ||
    action.type === EstimatesActionTypes.EstimateDuplicated),
    switchMapTo(this.licenseFacade.featureScheduleItems$),
    tap((scheduleItemsFeatureFlag) => {
      if (scheduleItemsFeatureFlag){
        this.router.navigate(['estimate-setup/drawings'], { state: { waitForResolver: false } })
      }
      else{
        this.router.navigate(['drawings'], { state: { waitForResolver: false } })
      }
    })
  );

  @Effect()
  customSizeAdded$ = this.actions$.pipe(
    ofType(PicklistsActionTypes.CustomSizeAdded),
    map((action:CustomSizeAdded) =>{
      return new TakeoffSetCustomSize(action.sizeId)}
    )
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
    tap(() => this.router.navigate(['login']))
  );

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

  @Effect()
  sendGainsightInfo$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.ReadyForGainsightCall),
    map(() => new SendGainsightInfo()))

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => loadContacts())
  ));

   navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
