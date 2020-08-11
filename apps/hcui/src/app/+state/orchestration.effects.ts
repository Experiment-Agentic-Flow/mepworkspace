import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { tap, filter, switchMapTo, map, combineLatest, switchMap, mergeMap, withLatestFrom } from 'rxjs/operators';
import {
  AuthActionTypes,
  AuthFacade,
  CustomerActionTypes,
  LicenseActionTypes,
  LicenseFacade,
  SendGainsightInfo,
  CustomerFacade,
  CustomerSelected,
  NewCustomerSelection,
  CustomerClaimAdded,
  CheckoutLicense,
  GetSession,
  LicenseCheckedOut,
  SessionAcquired,
  RequestInitialFeatureFlags,
  InitialFeatureFlagSuccess,
  LoadFeatureFlagsByGroup,
  LicenseState
} from '@hcworkspace/persist';
import { EstimatesActionTypes, LoadEstimate } from '@hcworkspace/hcui/estimates/data-access';
import { CloseoutActionTypes } from '@hcworkspace/hcui/closeout/data-access';
import { SummaryActionTypes, ApplyPricingUpdateSuccess } from '@hcworkspace/summary';
import { environment } from '../../environments/environment';
import { MepCredentialService } from '@hcworkspace/mepauthenticate';
import { TakeoffActionTypes, CollapseTicksheetPanel, TakeoffSetCustomSize } from '@hcworkspace/takeoff';
import { of } from 'rxjs';
import { AppSettingsActionTypes, LoadCompanySettings, CompanySettingsLoaded } from '@hcworkspace/application-settings';
import { PicklistsActionTypes, CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';


@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private authFacade: AuthFacade,
    private credentialsService: MepCredentialService,
    private licenseFacade: LicenseFacade
  ) {}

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
    filter(
      action =>
        action.type === EstimatesActionTypes.EstimateCreated || action.type === EstimatesActionTypes.EstimateDuplicated
    ),
    switchMapTo(this.licenseFacade.featureScheduleItems$),
    tap(scheduleItemsFeatureFlag => {
      if (scheduleItemsFeatureFlag) {
        this.router.navigate(['estimate-setup/drawings'], { state: { waitForResolver: false } });
      } else {
        this.router.navigate(['drawings'], { state: { waitForResolver: false } });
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
  );

  @Effect({ dispatch: false })
  customerSelectError$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelectedError),
    tap(() => this.router.navigate(['licenseError']))
  );

  @Effect({ dispatch: false })
  trialRequestSucess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestSuccess),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect({ dispatch: false })
  createTrialError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestError),
    tap(() => {
      this.router.navigate(['licenseError']), window.open(environment.trimbleEcom, '_blank');
    })
  );

  @Effect({ dispatch: false })
  apiError$ = this.actions$.pipe(
    ofType(
      CloseoutActionTypes.ApiErrorCloseout,
      EstimatesActionTypes.ApiErrorEstimates,
      TakeoffActionTypes.ApiErrorTakeoff
    ),
    combineLatest(this.authFacade.isAuthenticated$),
    filter(([action, authed]) => authed == true),
    tap(([errorString, auth]: [any, boolean]) => {
      this.navigateApiError(errorString);
    })
  );

  @Effect()
  priceUpdateApplied$ = this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => new LoadEstimate(action.payload))
  );

  @Effect()
  sendGainsightInfo$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.ReadyForGainsightCall),
    map(() => new SendGainsightInfo())
  );

  @Effect({ dispatch: false })
  sameCustomerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.SameCustomerSelection),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  customerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action: NewCustomerSelection) => {
      return new CustomerSelected(action.payload);
    })
  );

  @Effect({ dispatch: false })
  newTrial$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestSuccess),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  checkoutLicense$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
    map((action: CustomerClaimAdded) => {
      return new CheckoutLicense(action.payload);
    })
  );

  @Effect()
  checkSessionAcquired$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseCheckedOut),
    map((action: LicenseCheckedOut) => new GetSession())
  );

  @Effect()
  fetchFlags$ = this.actions$.pipe(
    ofType(AuthActionTypes.SessionAcquired),
    map((action: SessionAcquired) => new RequestInitialFeatureFlags())
  );

  @Effect()
  loadAppSettings$ = this.actions$.pipe(
    ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
    map((action: InitialFeatureFlagSuccess) => new LoadCompanySettings())
  );

  @Effect({ dispatch: false })
  selectRegion$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SelectRegionForAppSetting),
    tap(() => this.router.navigate(['region']))
  );

  @Effect()
  fetchFlagsByRegion$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.CompanySettingsLoaded),
    map((action: CompanySettingsLoaded) => action),
    withLatestFrom(this.licenseFacade.flagsByGroupLoaded$),
    mergeMap(([action, flagsByGroupLoaded]) => {

      //is really needed an extra check?
      if (action.payload.region == null) {
        return this.router.navigate(['region']);
      }
      // is really needed an extra check? - that is the case when industry is updated from app.component
      // and CompanySettingsLoaded action is dispatched again
      if (flagsByGroupLoaded) {
        return [new SendGainsightInfo()];
      }

      return [new SendGainsightInfo(), new LoadFeatureFlagsByGroup(action.payload.region)];
    })
  );

  @Effect({ dispatch: false })
  navigateToEstimate$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagSuccess),
    tap(() => this.router.navigate(['estimates']))
  );

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }
}
