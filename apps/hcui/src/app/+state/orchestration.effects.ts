import * as ContentSearchActions from '@hcworkspace/shared/content-search/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType, createEffect } from '@ngrx/effects';
import { Router } from '@angular/router';
import {
  tap,
  filter,
  switchMapTo,
  map,
  switchMap,
  withLatestFrom,
  mergeMap,
  catchError,
  take,
  concatMap,
} from 'rxjs/operators';

import {
  EstimatesActionTypes,
  LoadEstimate,
  EstimatesFacade,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded,
  LoadFinalPricingError,
  EditEstimate,
} from '@hcworkspace/hcui/estimates/data-access';
import { CloseoutActionTypes, CloseoutService } from '@hcworkspace/hcui/closeout/data-access';

import {
  TakeoffActionTypes,
  CollapseTicksheetPanel,
  TakeoffSetCustomSize,
} from '@hcworkspace/hcui/takeoff/data-access';
import { of } from 'rxjs';
import { PicklistsActionTypes, CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import {
  AppSettingsActionTypes,
  LoadCompanySettings,
  CompanySettingsLoaded,
  ClearCompanySettings,
  CompanySettingsSaved,
  UpdateCompanySettingsLoading,
  ApplicationSettingsFacade,
  SaveCompanyWbsForest,
} from '@hcworkspace/application-settings';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { RouterNavigationAction, ROUTER_NAVIGATION, ROUTER_REQUEST, ROUTER_NAVIGATED } from '@ngrx/router-store';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ApplyPricingUpdateSuccess, SummaryActionTypes } from '@hcworkspace/hcui/summary/data-access';
import { McaaAuthDetails, McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { CookieService } from 'ngx-cookie-service';
import * as OrchestrationActions from './orchestration.actions';
import * as annotationsActions from '@hcworkspace/shared/annotations/data-access';
import { DrawingsActionTypes, DrawingsFacade, UpdateEstimateVersion } from '@hcworkspace/hcui/drawings/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  MepAuthenticateFacade,
  MepCredentialService,
  MepAuthenticateActionTypes,
  GetSession,
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { AptrinsicService, GainsightAccount, GainsightUser } from '@hcworkspace/gainsight';
import {
  CheckoutLicense,
  ClearCustomerState,
  ClearLicenseState,
  CustomerActionTypes,
  CustomerClaimAdded,
  CustomerFacade,
  CustomerSelected,
  FeatureFlagsByGroupSuccess,
  LicenseActionTypes,
  LicenseFacade,
  LoadFeatureFlagsByGroup,
  NewCustomerSelection,
  RequestInitialFeatureFlags,
  RequestTrial,
} from '@hcworkspace/hcui/mep-license/data-access';
import { OrchestrationFacade } from './orchestration.facade';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';

@Injectable()
export class OrchestrationEffects {
  constructor(
    private actions$: Actions,
    private router: Router,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private mepCredentialService: MepCredentialService,
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private closeoutService: CloseoutService,
    private estimatesFacade: EstimatesFacade,
    private mcaaFacade: McaaFacade,
    private cookieService: CookieService,
    private appSettingsFacade: ApplicationSettingsFacade,
    private drawingFacade: DrawingsFacade,
    private aptrinsicService: AptrinsicService,
    private orchestrationFacade: OrchestrationFacade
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
      (action) =>
        action.type === EstimatesActionTypes.EstimateCreated || action.type === EstimatesActionTypes.EstimateDuplicated
    ),
    switchMapTo(this.licenseFacade.featureScheduleItems$),
    tap((scheduleItemsFeatureFlag) => {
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
    map((action: CustomSizeAdded) => {
      return new TakeoffSetCustomSize(action.sizeId);
    })
  );

  @Effect({ dispatch: false })
  loggedOut$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LOG_OUT_SUCCESS),
    switchMapTo(this.mepAuthenticateFacade.isAuthenticated$),
    filter((authenticated) => !authenticated),
    tap(() => {
      this.mcaaFacade.clearMcaaToken();
      this.router.navigate(['externalRedirect', { externalUrl: this.mepCredentialService.logoutUrl }]);
    })
  );

  @Effect({ dispatch: false })
  userAccessError$ = this.actions$.pipe(
    ofType(
      LicenseActionTypes.LicenseLoadError,
      CustomerActionTypes.CustomerLoadError,
      CustomerActionTypes.CustomerSelectedError
    ),
    tap(() => this.router.navigate(['apiError']))
  );

  @Effect()
  applicationSettingsError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagError, AppSettingsActionTypes.ApplicationSettingsError),
    switchMap(() => of(new UpdateCompanySettingsLoading(false))),
    tap(() => this.router.navigate(['apiError']))
  );

  @Effect({ dispatch: false })
  createTrialError$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestError),
    tap(() => {
      this.router.navigate(['licenseExpired']);
    })
  );

  @Effect({ dispatch: false })
  apiError$ = this.actions$.pipe(
    ofType(
      CloseoutActionTypes.ApiErrorCloseout,
      EstimatesActionTypes.ApiErrorEstimates,
      TakeoffActionTypes.ApiErrorTakeoff
    ),
    withLatestFrom(this.mepAuthenticateFacade.isAuthenticated$),
    filter(([action, authed]) => authed === true),
    tap(([errorString, auth]: [any, boolean]) => {
      this.navigateApiError(errorString);
    })
  );

  @Effect()
  priceUpdateApplied$ = this.actions$.pipe(
    ofType(SummaryActionTypes.ApplyPricingUpdateSuccess),
    map((action: ApplyPricingUpdateSuccess) => new LoadEstimate(action.payload))
  );

  @Effect({ dispatch: false })
  sameCustomerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.SameCustomerSelection),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  customerSelection$ = this.actions$.pipe(
    ofType(LicenseActionTypes.NewCustomerSelection),
    map((action: NewCustomerSelection) => new CustomerSelected(action.payload))
  );

  @Effect()
  requestTrial$ = this.actions$.pipe(
    ofType(CustomerActionTypes.NoCustomerAvailable),
    map(() => new RequestTrial())
  );

  @Effect({ dispatch: false })
  trialRequestSuccess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.TrialRequestSuccess),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  getAcceptanceTermsStatus$ = this.actions$.pipe(
    ofType(LicenseActionTypes.CustomerClaimAdded),
    map((action: CustomerClaimAdded) => TermsActions.getAcceptanceTermsStatus(action.payload))
  );

  @Effect()
  checkoutLicense$ = this.actions$.pipe(
    ofType(TermsActions.userHasAcceptedTerms, TermsActions.acceptedTermsSuccess),
    withLatestFrom(this.customerFacade.sku$),
    map(([_, sku]) => new CheckoutLicense(sku))
  );

  @Effect()
  clearCompanySettings$ = this.actions$.pipe(
    ofType(LicenseActionTypes.LicenseCheckedOut),
    map(() => new ClearCompanySettings())
  );

  @Effect()
  checkSessionAcquired$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.ClearCompanySettings),
    map(() => new GetSession())
  );

  @Effect()
  activateEstimateTakeoff$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATION),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: true }))
  );

  @Effect()
  deactivateEstimateTakeoff$ = this.actions$.pipe(
    ofType(ROUTER_REQUEST),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return !url.startsWith('/estimate-takeoff');
    }),
    map(() => EstimateTakeoffActions.setActivateTakeoff({ activated: false }))
  );

  @Effect()
  clearSearchContent$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATED),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    withLatestFrom(this.estimateTakeoffFacade.activated$),
    filter(([{ url }, activated]) => {
      return !url.startsWith('/estimate-takeoff') && activated === true;
    }),
    map(() => {
      return ContentSearchActions.cancelSearch();
    })
  );

  @Effect()
  fetchFlags$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SessionAcquired),
    map(() => new RequestInitialFeatureFlags())
  );

  @Effect()
  loadSettings$ = this.actions$.pipe(
    ofType(LicenseActionTypes.InitialFeatureFlagSuccess),
    map(() => new LoadCompanySettings())
  );

  @Effect({ dispatch: false })
  navigateEulaPage$ = this.actions$.pipe(
    ofType(TermsActions.userNeedsToAcceptTerms),
    tap(() => this.router.navigate(['eula']))
  );

  @Effect({ dispatch: false })
  selectRegion$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SelectRegionForCompanySettings),
    tap(() => this.router.navigate(['region']))
  );

  @Effect()
  fetchFlagsByRegion$ = this.actions$.pipe(
    ofType<CompanySettingsLoaded | CompanySettingsSaved>(
      AppSettingsActionTypes.CompanySettingsLoaded,
      AppSettingsActionTypes.CompanySettingsSaved
    ),
    mergeMap((action) => [
      OrchestrationActions.sendGainsightInfo(),
      new LoadFeatureFlagsByGroup(action.payload.region),
      new UpdateCompanySettingsLoading(true),
    ])
  );

  @Effect()
  navigateToEstimates$ = this.actions$.pipe(
    ofType(OrchestrationActions.navigateToEstimates),
    switchMap(() => of(new UpdateCompanySettingsLoading(false))),
    tap(() => this.router.navigate(['estimates']))
  );

  @Effect()
  featureFlagsByGroupSuccess$ = this.actions$.pipe(
    ofType(LicenseActionTypes.FeatureFlagsByGroupSuccess),
    map((action: FeatureFlagsByGroupSuccess) => {
      return OrchestrationActions.doWorkBehindFeatureFlag();
    })
  );

  @Effect()
  doWorkBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.doWorkBehindFeatureFlag),
    map(() => {
      return OrchestrationActions.checkNextActionWithFeatureFlag();
    })
  );

  @Effect()
  handleWorkBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.checkNextActionWithFeatureFlag),
    withLatestFrom(this.orchestrationFacade.actionsWithFeatureFlag$),
    map(([_, actionsWithFeatureFlag]) => {
      const nextActionToDispatch = actionsWithFeatureFlag.find((item) => item.isExecuted === false);
      if (nextActionToDispatch == null) {
        return OrchestrationActions.workBehindFeatureFlagDone();
      }
      return OrchestrationActions.executeActionWithFeatureFlag({ payload: nextActionToDispatch });
    })
  );

  @Effect()
  executeActionBehindFeatureFlag$ = this.actions$.pipe(
    ofType(OrchestrationActions.executeActionWithFeatureFlag),
    withLatestFrom(this.licenseFacade.featureFlagData$),
    map(([action, featureFlagData]) => {
      if (featureFlagData[action.payload.flag] === true) {
        return action.payload.action;
      }
      return OrchestrationActions.checkNextActionWithFeatureFlag();
    })
  );

  @Effect()
  mcaaAuthenticationTokenNotFound$ = this.actions$.pipe(
    ofType(McaaActions.authenticateMcaaTokenOnLoginCalled, McaaActions.mcaaAuthenticationTokenNotFound),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  loadAnnotationsTemplateSuccess$ = this.actions$.pipe(
    ofType(annotationsActions.loadAnnotationsTemplateSuccess),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  loadAnnotationsTemplateError$ = this.actions$.pipe(
    ofType(annotationsActions.loadAnnotationsTemplateError),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  @Effect()
  workBehindFeatureFlagDone$ = this.actions$.pipe(
    ofType(OrchestrationActions.workBehindFeatureFlagDone),
    map(() => OrchestrationActions.loginAndCustomerSetupDone())
  );

  @Effect()
  loginAndCustomerSetupDone$ = this.actions$.pipe(
    ofType(OrchestrationActions.loginAndCustomerSetupDone),
    map(() => OrchestrationActions.navigateToEstimates())
  );

  @Effect()
  updateSettingsWithCustomerWbsForest$ = this.actions$.pipe(
    ofType(WbsActions.createCustomerForestWbsSuccess),
    withLatestFrom(this.appSettingsFacade.companySettings$),
    map(([action, companySettings]) => {
      companySettings.estimationSettings = {
        wbsForestId: action.wbsTreeResponse.forestId,
      };
      return new SaveCompanyWbsForest(companySettings);
    })
  );

  @Effect()
  saveCompanyWbsForestSuccess$ = this.actions$.pipe(
    ofType(AppSettingsActionTypes.SaveCompanyWbsForestSuccess),
    map(() => WbsActions.checkAdditionalTreesForForest())
  );

  @Effect()
  setCustomerTrees$ = this.actions$.pipe(
    ofType(
      WbsActions.createAdditionalTreesForForestSuccess,
      WbsActions.setCustomerTrees,
      WbsActions.additionalTreesForForestChecked
    ),
    map(() => OrchestrationActions.checkNextActionWithFeatureFlag())
  );

  loadContacts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SummaryActionTypes.LoadContacts),
      map(() => ContactsLoadContactsAction())
    )
  );

  @Effect()
  loadEstimateFinalPricing$ = this.actions$.pipe(
    ofType(EstimatesActionTypes.LoadEstimateFinalPricing),
    switchMap((action: LoadEstimateFinalPricing) => {
      return this.closeoutService.getFinalPricing(action.payload).pipe(
        map((data) => {
          this.estimatesFacade.setFinalPricingCheckInProgress(false);
          if (data && data.footerProjectTotal > 0) {
            return new EstimateFinalPricingLoaded(true, action.payload);
          } else {
            return new EstimateFinalPricingLoaded(false, action.payload);
          }
        }),
        catchError((error) => {
          return of(new LoadFinalPricingError(error, action.payload));
        })
      );
    })
  );

  @Effect()
  setToken$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.SetToken),
    mergeMap(() => [new ClearCustomerState(), new ClearLicenseState()])
  );

  @Effect()
  clearCustomerState$ = this.actions$.pipe(
    ofType(CustomerActionTypes.ClearCustomerState),
    map(() => OrchestrationActions.navigateToCustomers())
  );

  @Effect({ dispatch: false })
  sendGainSightInfo$ = this.actions$.pipe(
    ofType(OrchestrationActions.sendGainsightInfo),
    withLatestFrom(
      this.mepAuthenticateFacade.sessionToken$,
      this.licenseFacade.license$,
      this.customerFacade.customer$,
      this.appSettingsFacade.companySettings$
    ),
    map(([_, sessionToken, license, customer, companySettings]) => {
      const userFields = new GainsightUser();
      userFields.id = sessionToken.uuid;
      userFields.email = sessionToken.email;
      userFields.lastName = sessionToken.name;
      // don't have sign up date
      // userFields.plan = license.productSku;
      userFields.subscriptionId = license.productSku;
      userFields.RegionNameCustom = companySettings.region;
      userFields.IndustrySettingCustom = companySettings.industry;
      userFields.BrowserLanguage = getBrowserCultureLang();

      const accountFields = new GainsightAccount();
      accountFields.id = customer.accountId;
      accountFields.name = customer.accountName;
      accountFields.Program = customer.sku;

      this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
    })
  );

  @Effect()
  loginIsValid$ = this.actions$.pipe(
    ofType(MepAuthenticateActionTypes.LoginIsValid),
    map(() => OrchestrationActions.navigateToEstimates())
  );

  @Effect({ dispatch: false })
  navigateToCustomers$ = this.actions$.pipe(
    ofType(OrchestrationActions.navigateToCustomers),
    tap(() => this.router.navigate(['customers']))
  );

  @Effect()
  takeoffUpdateEstimateVersion$ = this.actions$.pipe(
    ofType(ROUTER_NAVIGATION),
    map((r: RouterNavigationAction) => ({
      url: r.payload.routerState.url,
    })),
    filter(({ url }) => {
      return url.startsWith('/takeoff') || url.startsWith('/ticksheet');
    }),
    map(() => new UpdateEstimateVersion())
  );

  @Effect()
  updateEstimateVersion$ = this.actions$.pipe(
    ofType(DrawingsActionTypes.UpdateEstimateVersion, EstimatesActionTypes.DuplicatedUpdateEstimateVersion),
    concatMap((action) =>
      of(action).pipe(
        withLatestFrom(
          this.licenseFacade.featureNewTakeoff$,
          this.estimatesFacade.selectedEstimate$,
          this.licenseFacade.featureScheduleItems$,
          this.drawingFacade.allDrawings$
        ),
        filter(([action, featureNewTakeoff, selectedEstimate, featureScheduleItems, allDrawings]) => {
          const hasDigitalDrawing = allDrawings.filter((d) => d.isDigitalDrawing);
          if (featureNewTakeoff === false) {
            return false;
          }
          if (hasDigitalDrawing.length !== 0) {
            return false;
          }
          if (selectedEstimate.version == 2) {
            return false;
          }
          if (
            (selectedEstimate.region === 'US' || selectedEstimate.region === 'CA') &&
            selectedEstimate.industry === DiscriminatorIndustry.Mechanical
          ) {
            return false;
          }
          return true;
        })
      )
    ),
    map(([action, featureNewTakeoff, selectedEstimate, featureScheduleItems, allDrawings]) => {
      selectedEstimate.version = 2;
      return new EditEstimate(selectedEstimate, featureScheduleItems);
    })
  );

  navigateApiError(errorString: any) {
    const errorStringText = JSON.stringify(errorString);
    this.router.navigate(['apiError'], { queryParams: { errorMessage: errorStringText } });
  }

  private isCookieMcaaAuthCookie(cookie): cookie is McaaAuthDetails {
    const mcaa = cookie as McaaAuthDetails;
    return mcaa.mcaaTokenExpired != null && mcaa.mcaaLinkDate != null && mcaa.mcaaToken != null;
  }
}
