import { Router } from '@angular/router';
import { TestBed, inject } from '@angular/core/testing';
import { OrchestrationEffects } from './orchestration.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot, getTestScheduler, cold } from 'jasmine-marbles';
import {
  LicenseLoadError,
  CustomerSelected,
  CustomerLoadError,
  CustomerSelectedError,
  TrialRequestSuccess,
  TrialRequestError,
  LicenseFacade,
  SameCustomerSelection,
  NewCustomerSelection,
  RequestTrial,
  NoCustomerAvailable,
  CheckoutLicense,
  CustomerClaimAdded,
  LicenseCheckedOut,
  RequestInitialFeatureFlags,
  InitialFeatureFlagSuccess,
  FeatureFlagsByGroupSuccess,
  LoadFeatureFlagsByGroup,
  FeatureFlagError,
  CustomerFacade,
  ClearCustomerState,
  ClearLicenseState,
} from '@hcworkspace/hcui/mep-license/data-access';
import {
  EstimateSelected,
  EstimateCreated,
  LoadEstimate,
  ApiErrorEstimates,
  EstimateDuplicated,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded,
  EstimatesFacade,
  LoadFinalPricingError,
  DuplicatedUpdateEstimateVersion,
  EditEstimate,
  Estimate,
} from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorCloseout, CloseoutService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimateViewModel, DuplicateEstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { ApiErrorTakeoff, TakeoffSetCustomSize } from '@hcworkspace/hcui/takeoff/data-access';
import {
  ClearCompanySettings,
  LoadCompanySettings,
  SelectRegionForCompanySettings,
  CompanySettingsSaved,
  ApplicationSettingsError,
  UpdateCompanySettingsLoading,
  ApplicationSettingsFacade,
  SaveCompanyWbsForest,
  SaveCompanyWbsForestSuccess,
} from '@hcworkspace/application-settings';
import { CustomSizeAdded } from '@hcworkspace/hcui/picklist/data-access';
import { loadContacts as ContactsLoadContactsAction } from '@hcworkspace/shared/contacts/data-access';
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';

import { ROUTER_NAVIGATED, ROUTER_NAVIGATION, ROUTER_REQUEST } from '@ngrx/router-store';
import * as ContentSearchActions from '@hcworkspace/shared/content-search/data-access';
import * as EstimateTakeoffActions from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  ApplyPricingUpdateSuccess,
  LoadContacts as SummaryLoadContactsAction,
} from '@hcworkspace/hcui/summary/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { CookieService } from 'ngx-cookie-service';
import { CompanySettings, EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import * as OrchestrationActions from './orchestration.actions';
import { DrawingsFacade, UpdateEstimateVersion } from '@hcworkspace/hcui/drawings/data-access';
import { using } from 'jasmine-test-cases';
import {
  GetSession,
  LoginIsValid,
  LogoutSuccess,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  SetToken,
} from '@hcworkspace/shared/mep-authenticate/data-access';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { getBrowserCultureLang } from '@ngneat/transloco';
import * as AnnotationsActions from '@hcworkspace/shared/annotations/data-access';
import { OrchestrationFacade } from './orchestration.facade';
import { ActionWithFeatureFlag } from './orchestration.reducer';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';

describe('Orchestration effects', () => {
  let actions$: Observable<any> = <any>{};

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };
    const mepCredentialService = {
      get logoutUrl() {
        return '';
      },
      loginAuthViaTpass() {},
    };
    const customerFacadeStub = <any>{
      get sku$() {
        return EMPTY;
      },
    };

    const estimateTakeoffFacadeStub = <any>{
      get activated$() {
        return EMPTY;
      },
    };

    const closeoutServiceStub: CloseoutService = <any>{
      getFinalPricing: () => {},
    };

    const estimateFacadeStub: EstimatesFacade = <any>{
      setFinalPricingCheckInProgress: () => {},
    };

    const mcaaFacadeStub = {
      authenticateMcaaTokenWithExistingDetails() {},
      clearMcaaToken() {},
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(),
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const drawingFacadeStub: DrawingsFacade = <any>{
      allDrawings$: of([]),
    };

    const orchestrationFacadeStub: OrchestrationFacade = <any>{
      get actionsWithFeatureFlag$() {
        return EMPTY;
      },
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        OrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: CloseoutService, useFactory: () => closeoutServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: McaaFacade, useFactory: () => mcaaFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: OrchestrationFacade, useFactory: () => orchestrationFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', inject([OrchestrationEffects], (service: OrchestrationEffects) => {
    expect(service).toBeTruthy();
  }));

  describe('navigateToEstimateSetup$', () => {
    it('should redirect to estimate-setup/drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateCreated: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateCreated });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateCreated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateCreated = new EstimateCreated(<any>{});
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);
      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to estimate-setup/drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const model = new EstimateViewModel('test');
      const duplicateModel = new DuplicateEstimateViewModel('test', 'user', 'en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['estimate-setup/drawings'], { state: { waitForResolver: false } });
    });

    it('should redirect to drawings when the EstimateDuplicated action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const model = new EstimateViewModel('test');

      const duplicateModel = new DuplicateEstimateViewModel('test', 'user', 'en');

      const estimateDuplicated: EstimateDuplicated = new EstimateDuplicated(duplicateModel, model);
      actions$ = hot('--a', { a: estimateDuplicated });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateToEstimateSetup$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: false } });
    });
  });

  describe('navigateFromEstimateSelectedToDrawings$', () => {
    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is false', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(false);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });

    it('should redirect to drawings when the EstimateSelected action is dispatched and the scheduleitems feature flag is true', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureScheduleItems$ = of(true);

      const estimateSelected: EstimateSelected = new EstimateSelected('id');
      actions$ = hot('--a', { a: estimateSelected });

      const subject = TestBed.inject(OrchestrationEffects);

      subject.navigateFromEstimateSelectedToDrawings$.subscribe();
      getTestScheduler().flush();

      expect(router.navigate).toHaveBeenCalledWith(['drawings'], { state: { waitForResolver: true } });
    });
  });

  describe('Redirects', () => {
    it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(false);

      const mcaaFacade = TestBed.inject(McaaFacade);
      spyOn(mcaaFacade, 'clearMcaaToken');

      const credentialsServiceStub = TestBed.inject(MepCredentialService);
      spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url');

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(OrchestrationEffects);

      actions$ = hot('a', { a: new LogoutSuccess() });

      subject.loggedOut$.subscribe(() => {
        expect(mcaaFacade.clearMcaaToken).toHaveBeenCalled();
        expect(routerSpy).toHaveBeenCalledWith(['externalRedirect', { externalUrl: 'logout-url' }]);
        done();
      });
      getTestScheduler().flush();
    });

    it('should redirect to api error on customer load error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerLoadError: CustomerLoadError = new CustomerLoadError('id');
      actions$ = hot('a', { a: customerLoadError });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error on customer select error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerSelectError: CustomerSelectedError = new CustomerSelectedError('id');
      actions$ = hot('a', { a: customerSelectError });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on license load error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const licenseLoadError: LicenseLoadError = new LicenseLoadError('id');
      actions$ = hot('a', { a: licenseLoadError });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on feature flag error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const featureFlagError: FeatureFlagError = new FeatureFlagError();
      actions$ = hot('a', { a: featureFlagError });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', { a: new UpdateCompanySettingsLoading(false) })
      );
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on application settings error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const applicationSettingsError: ApplicationSettingsError = new ApplicationSettingsError('');
      actions$ = hot('a', { a: applicationSettingsError });

      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', { a: new UpdateCompanySettingsLoading(false) })
      );
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to license error on trial request error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const trialError: TrialRequestError = new TrialRequestError('any');
      actions$ = hot('a', { a: trialError });

      const subject = TestBed.inject(OrchestrationEffects);

      expect(subject.createTrialError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['licenseExpired']);
    });

    it('should disptach an action to load the specified estimate after a price update has successfully been applied', () => {
      actions$ = hot('a', { a: new ApplyPricingUpdateSuccess('estimate-id') });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.priceUpdateApplied$).toBeObservable(hot('a', { a: new LoadEstimate('estimate-id') }));
    });
  });

  it('should dispatch an action to add in state the new custom size added after new size is created in takeoff', () => {
    const sizes = ['1', '2', '3'];
    actions$ = hot('a', { a: new CustomSizeAdded(sizes, '1', '7') });
    const subject = TestBed.inject(OrchestrationEffects);
    expect(subject.customSizeAdded$).toBeObservable(hot('a', { a: new TakeoffSetCustomSize('7') }));
  });

  describe('api errors', () => {
    it('should redirect to api error on estimates api error', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const apiError: ApiErrorEstimates = new ApiErrorEstimates('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => emits.push(e));

      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({ test: 'test' });
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(
        ['apiError'],
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Estimates"}' }) })
      );
    });

    it('should redirect to api error on closeout api error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorCloseout = new ApiErrorCloseout('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => emits.push(e));
      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({});
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(
        ['apiError'],
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Closeout"}' }) })
      );
    });

    it('should redirect to api error on takeoff api error', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(true);

      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      const apiError: ApiErrorTakeoff = new ApiErrorTakeoff('any');
      actions$ = hot('--a', { a: apiError, b: true });
      const emits = [];

      const subject = TestBed.inject(OrchestrationEffects);
      subject.apiError$.subscribe((e) => emits.push(e));
      getTestScheduler().flush();

      expect(emits[0]).toEqual([apiError, true]);

      spyOn(subject, 'navigateApiError');
      subject.navigateApiError({});
      expect(subject.navigateApiError).toHaveBeenCalled();

      expect(router.navigate).toHaveBeenCalledWith(
        ['apiError'],
        Object({ queryParams: Object({ errorMessage: '{"payload":"any","type":"API Error Takeoff"}' }) })
      );
    });
  });

  it('should redirect to estimates page on SameCustomerSelection action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  it('should dispatch CustomerSelected on NewCustomerSelection action', () => {
    const customer = <any>{ accountId: '1234' };
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });

  it('should dispatch RequestTrial on NoCustomerAvailable action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new NoCustomerAvailable() });

    expect(subject.requestTrial$).toBeObservable(hot('a', { a: new RequestTrial() }));
  });

  it('should redirect to customers page on request trial success', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new TrialRequestSuccess() });

    expect(subject.trialRequestSuccess$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['customers']);
  });

  it('should dispatch CheckoutLicense on TermsActions.userHasAcceptedTerms action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new CheckoutLicense('sku') }));
  });

  it('should dispatch CheckoutLicense on TermsActions.acceptedTermsSuccess action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new CheckoutLicense('sku') }));
  });

  it('should dispatch ClearCompanySettings on LicenseCheckedOut action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new LicenseCheckedOut(<any>{}) });

    expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: new ClearCompanySettings() }));
  });

  it('should be starts with /estimate-takeoff to  dispatch setActivateTakeoff true on ROUTER_NAVIGATION action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATION,
      payload: {
        routerState: {
          url: '/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.activateEstimateTakeoff$).toBeObservable(
      hot('a', { a: EstimateTakeoffActions.setActivateTakeoff({ activated: true }) })
    );
  });

  it('should  not be starts with /estimate-takeoff to dispatch  setActivateTakeoff  false on ROUTER_REQUEST action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_REQUEST,
      payload: {
        routerState: {
          url: '/not/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.deactivateEstimateTakeoff$).toBeObservable(
      hot('a', { a: EstimateTakeoffActions.setActivateTakeoff({ activated: false }) })
    );
  });

  it('should  not be starts with /estimate-takeoff to dispatch  ContentSearchActions.cancelSearch  on ROUTER_NAVIGATED action', () => {
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOnProperty(estimateTakeoffFacade, 'activated$').and.returnValue(of(true));

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    const routerNavigatedAction = {
      type: ROUTER_NAVIGATED,
      payload: {
        routerState: {
          url: '/not/estimate-takeoff',
        },
      },
    };
    actions$ = hot('a', { a: routerNavigatedAction });
    expect(subject.clearSearchContent$).toBeObservable(hot('a', { a: ContentSearchActions.cancelSearch() }));
  });

  using
    .cases('/takeoff', '/ticksheet')
    .it(
      'should be starts with /takeoff or /ticksheet to dispatch UpdateEstimateVersion  on ROUTER_NAVIGATION action',
      (url) => {
        const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
        const routerNavigatedAction = {
          type: ROUTER_NAVIGATION,
          payload: {
            routerState: {
              url: url,
            },
          },
        };
        actions$ = hot('a', { a: routerNavigatedAction });
        expect(subject.takeoffUpdateEstimateVersion$).toBeObservable(hot('a', { a: new UpdateEstimateVersion() }));
      }
    );

  it('should dispatch GetSession on ClearCompanySettings action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new ClearCompanySettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch RequestInitialFeatureFlags on SessionAcquired action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.fetchFlags$).toBeObservable(hot('a', { a: new RequestInitialFeatureFlags() }));
  });

  it('should redirect to region page on SelectRegionForCompanySettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SelectRegionForCompanySettings() });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  it('should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    const payload = 'UK';
    actions$ = hot('a', { a: new CompanySettingsSaved(<any>{ region: payload }) });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(abc)', {
        a: OrchestrationActions.sendGainsightInfo(),
        b: new LoadFeatureFlagsByGroup(payload),
        c: new UpdateCompanySettingsLoading(true),
      })
    );
  });

  it('should redirect to estimates page on navigateToEstimates action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: OrchestrationActions.navigateToEstimates() });

    expect(subject.navigateToEstimates$).toBeObservable(hot('a', { a: new UpdateCompanySettingsLoading(false) }));
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  describe('loadAnnotationsTemplateSuccess$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadAnnotationsTemplateSuccess action', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplateSuccess(<any>{}) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadAnnotationsTemplateSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('loadAnnotationsTemplateError$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadAnnotationsTemplateError action', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplateError(<any>{}) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loadAnnotationsTemplateError$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('featureFlagsByGroupSuccess$', () => {
    it('should dispatch doWorkBehindFeatureFlag action', () => {
      actions$ = hot('a', { a: new FeatureFlagsByGroupSuccess(<any>{ TruEst_NewGraphicalTakeoff: true }) });
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.featureFlagsByGroupSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() })
      );
    });
  });

  it('should dispatch [Contacts] loadContacts action on [Summary] loadContacts action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new SummaryLoadContactsAction() });

    expect(subject.loadContacts$).toBeObservable(hot('a', { a: ContactsLoadContactsAction() }));
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerClaimAdded action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new CustomerClaimAdded('sku') });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku') })
    );
  });

  it('should dispatch LoadCompanySettings on InitialFeatureFlagSuccess action', () => {
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new InitialFeatureFlagSuccess(<any>{}) });

    expect(subject.loadSettings$).toBeObservable(hot('a', { a: new LoadCompanySettings() }));
  });

  it('should redirect to eula page on TermsActions.userNeedToAcceptTerms action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userNeedsToAcceptTerms });

    expect(subject.navigateEulaPage$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['eula']);
  });

  describe('loadFinalPricing', () => {
    it('should return EstimateFinalPricingLoaded action with true when the footerProjectTotal is > 0', () => {
      const data = { footerProjectTotal: 100 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(true, estimateId) })
      );
    });

    it('should return EstimateFinalPricingLoaded action action with false when the footerProjectTotal is 0', () => {
      const data = { footerProjectTotal: 0 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(false, estimateId) })
      );
    });

    it('should emit a LoadFinalPricingError action when there was an error on loading final pricing', () => {
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('#', {}, 'error!'));

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new LoadFinalPricingError('error!', 'estimateId') })
      );
    });

    it('should invoke setFinalPricingCheckInProgress when final price loaded', () => {
      const data = { footerProjectTotal: 100 };
      const closeoutServiceStub = TestBed.inject(CloseoutService);
      spyOn(closeoutServiceStub, 'getFinalPricing').and.returnValue(cold('a', { a: data }));

      const estimateFacade = TestBed.inject(EstimatesFacade);
      const setFinalPricingCheckInProgressSpy = spyOn(estimateFacade, 'setFinalPricingCheckInProgress');

      const estimateId = 'estimateId';
      actions$ = hot('a', { a: new LoadEstimateFinalPricing(estimateId) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
      expect(subject.loadEstimateFinalPricing$).toBeObservable(
        hot('a', { a: new EstimateFinalPricingLoaded(true, estimateId) })
      );
      expect(setFinalPricingCheckInProgressSpy).toHaveBeenCalled();
    });
  });

  it('should dispatch a ClearCustomerState and ClearLicenseState action after the token has been set', () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    expect(subject.setToken$).toBeObservable(hot('(ab)', { a: new ClearCustomerState(), b: new ClearLicenseState() }));
  });

  it('should dispatch a NavigateToCustomer action after the customer state has been cleared', () => {
    actions$ = hot('a', { a: new ClearCustomerState() });
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);
    expect(subject.clearCustomerState$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToCustomers() }));
  });

  describe('updateSettingsWithCustomerWbsForest$', () => {
    it('should dispatch SaveCompanyWbsForest', () => {
      const treeResponse: WbsTreeResponse = <any>{
        id: '1234',
        forestId: 'testForestId',
      };
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'testForestId',
      };
      const companySettings: CompanySettings = <any>{ estimationSettings: estimationSettings };
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{});

      actions$ = hot('a', {
        a: WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse, additionalTreesToCreate: [] }),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.updateSettingsWithCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: new SaveCompanyWbsForest(companySettings),
        })
      );
    });
  });

  describe('setCustomerTrees$', () => {
    it('should dispatch checkNextActionWithFeatureFlag actions on WbsActions.createAdditionalTreesForForestSuccess', () => {
      actions$ = hot('a', { a: WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: [] }) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag actions on WbsActions.setCustomerTrees', () => {
      actions$ = hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: [] }) });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag actions on WbsActions.additionalTreesForForestChecked', () => {
      actions$ = hot('a', { a: WbsActions.additionalTreesForForestChecked() });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  it('should dispatch EditEstimate on EstimatesActionTypes.DuplicatedUpdateEstimateVersion action', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      region: 'UK',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new DuplicatedUpdateEstimateVersion() });
    expect(subject.updateEstimateVersion$).toBeObservable(hot('a', { a: new EditEstimate(estimate, true) }));
  });

  it('should dispatch EditEstimate on DrawingsActionTypes.UpdateEstimateVersion action', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new UpdateEstimateVersion() });
    expect(subject.updateEstimateVersion$).toBeObservable(hot('a', { a: new EditEstimate(estimate, true) }));
  });

  it('should not dispatch EditEstimate on DrawingsActionTypes.UpdateEstimateVersion action when featureNewTakeoff is false', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);
    licenseFacade.featureNewTakeoff$ = of(false);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new UpdateEstimateVersion() });
    const result = [];
    subject.updateEstimateVersion$.subscribe((data) => {
      result.push(data);
    });
    expect(result[0]).toEqual(undefined);
  });

  it('should not dispatch EditEstimate on DrawingsActionTypes.UpdateEstimateVersion action when estimate has digital drawings ', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: true }]);

    const estimate = <Estimate>{
      name: 'estimateName',
      id: 'estimateId',
      region: 'CA',
      industry: 'Electrical',
      version: 1,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new UpdateEstimateVersion() });

    const result = [];
    subject.updateEstimateVersion$.subscribe((data) => {
      result.push(data);
    });
    expect(result[0]).toEqual(undefined);
  });

  it('should not dispatch EditEstimate on DrawingsActionTypes.UpdateEstimateVersion action when estimate version is 2 ', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(true);
    licenseFacade.featureNewTakeoff$ = of(true);

    const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

    const estimate = <Estimate>{
      name: 'estimateName1',
      id: 'estimateId1',
      region: 'CA',
      industry: 'Electrical',
      version: 2,
    };
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    actions$ = hot('a', { a: new UpdateEstimateVersion() });

    const result = [];
    subject.updateEstimateVersion$.subscribe((data) => {
      result.push(data);
    });
    expect(result[0]).toEqual(undefined);
  });

  using
    .cases('US', 'UK')
    .it(
      'should not dispatch EditEstimate on DrawingsActionTypes.UpdateEstimateVersion action when region is US/CA industry is Mechanical',
      (regionValue) => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureScheduleItems$ = of(true);
        licenseFacade.featureNewTakeoff$ = of(true);

        const drawingFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
        drawingFacade.allDrawings$ = <any>of([{ isDigitalDrawing: false }]);

        const estimate = <Estimate>{
          name: 'estimateName',
          id: 'estimateId',
          region: regionValue,
          industry: 'Mechanical',
          version: 1,
        };
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of(estimate);

        const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

        actions$ = hot('a', { a: new UpdateEstimateVersion() });

        const result = [];
        subject.updateEstimateVersion$.subscribe((data) => {
          result.push(data);
        });
        expect(result[0]).toEqual(undefined);
      }
    );
  describe('sendGainSightInfo', () => {
    it('should setup the gain sight with customer details', () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = of(<any>{ region: 'region', industry: 'industry' });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            id: 'uuid',
            email: 'email',
            lastName: 'name',
            subscriptionId: 'productSku',
            RegionNameCustom: 'region',
            IndustrySettingCustom: 'industry',
            BrowserLanguage: getBrowserCultureLang(),
          }),
          jasmine.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
        getTestScheduler().flush();
      });
    });
  });

  describe('navigateToCustomer$', () => {
    it('should navigate to customers page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(OrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.navigateToCustomers() });

      expect(subject.navigateToCustomers$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  describe('loginIsValid$', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject = TestBed.inject(OrchestrationEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToEstimates() }));
    });
  });

  describe('saveCompanyWbsForestSuccess$', () => {
    it('should dispatch checkAdditionalTreesForForest on SaveCompanyWbsForestSuccess action', () => {
      actions$ = hot('a', {
        a: new SaveCompanyWbsForestSuccess(<any>{}),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.saveCompanyWbsForestSuccess$).toBeObservable(
        hot('a', {
          a: WbsActions.checkAdditionalTreesForForest(),
        })
      );
    });
  });

  describe('mcaaAuthenticationTokenNotFound$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on authenticateMcaaTokenOnLoginCalled action', () => {
      actions$ = hot('a', {
        a: McaaActions.authenticateMcaaTokenOnLoginCalled(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.mcaaAuthenticationTokenNotFound$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on mcaaAuthenticationTokenNotFound action', () => {
      actions$ = hot('a', {
        a: McaaActions.mcaaAuthenticationTokenNotFound(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.mcaaAuthenticationTokenNotFound$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  it('should dispatch checkNextActionWithFeatureFlag on doWorkBehindFeatureFlag action', () => {
    actions$ = hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() });
    const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

    expect(subject.doWorkBehindFeatureFlag$).toBeObservable(
      hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
    );
  });

  describe('handleWorkBehindFeatureFlag$', () => {
    it('should dispatch executeActionWithFeatureFlag on checkNextActionWithFeatureFlag action when a action with feature flag is not executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Flag',
        isExecuted: false,
      };
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of([actionWithFeatureFlag]));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) })
      );
    });

    it('should dispatch workBehindFeatureFlagDone on checkNextActionWithFeatureFlag action when all actions with feature flag are executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionsWithFeatureFlag: ActionWithFeatureFlag[] = [
        {
          action: <any>{},
          flag: 'Flag1',
          isExecuted: true,
        },
        {
          action: <any>{},
          flag: 'Flag2',
          isExecuted: true,
        },
      ];
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of(actionsWithFeatureFlag));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.handleWorkBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.workBehindFeatureFlagDone() })
      );
    });
  });

  describe('executeActionBehindFeatureFlag$', () => {
    it('should dispatch the action set on payload on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: true,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);

      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: true }));
      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(hot('a', { a: <any>{} }));
    });

    it('should dispatch checkNextActionWithFeatureFlag on executeActionWithFeatureFlag action when a flag is set to false', () => {
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Test_Flag',
        isExecuted: false,
      };

      actions$ = hot('a', { a: OrchestrationActions.executeActionWithFeatureFlag({ payload: actionWithFeatureFlag }) });

      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(of(<any>{ Test_Flag: false }));

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.executeActionBehindFeatureFlag$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('workBehindFeatureFlagDone$', () => {
    it('should dispatch loginAndCustomerSetupDone on workBehindFeatureFlagDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.workBehindFeatureFlagDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.workBehindFeatureFlagDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.loginAndCustomerSetupDone(),
        })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToEstimates on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject: OrchestrationEffects = TestBed.inject(OrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToEstimates(),
        })
      );
    });
  });
});
