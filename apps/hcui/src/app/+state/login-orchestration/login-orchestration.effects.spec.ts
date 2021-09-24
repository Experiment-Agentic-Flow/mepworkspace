import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { hot, getTestScheduler } from 'jasmine-marbles';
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
} from '@hcworkspace/shared/mep-license/data-access';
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
import * as TermsActions from '@hcworkspace/shared/terms-of-service/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { CompanySettings, EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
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
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as OrchestrationActions from '../orchestration.actions';
import { OrchestrationFacade } from '../orchestration.facade';
import { ActionWithFeatureFlag } from '../orchestration.reducer';
import * as ScalesActions from '@hcworkspace/shared/scales/data-access';
import * as SettingsActions from '@hcworkspace/shared/user-settings/data-access';
import * as SymbolPointsActions from '@hcworkspace/shared/symbol-points/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };

    const mepCredentialService = {
      get logoutUrl() {
        return '';
      },
      get redirectUrl() {
        return '';
      },
      loginAuthViaTpass() {},
    };

    const customerFacadeStub = <any>{
      get sku$() {
        return EMPTY;
      },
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

    const orchestrationFacadeStub: OrchestrationFacade = <any>{
      get actionsWithFeatureFlag$() {
        return EMPTY;
      },
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      get featureFlagData$() {
        return EMPTY;
      },
      featureProjects$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: MepCredentialService, useFactory: () => mepCredentialService },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: McaaFacade, useFactory: () => mcaaFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: OrchestrationFacade, useFactory: () => orchestrationFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  describe('Redirects', () => {
    it('should redirect to the logout page when LogoutSuccess action is dispatched', (done) => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.isAuthenticated$ = of(false);

      const mcaaFacade = TestBed.inject(McaaFacade);
      spyOn(mcaaFacade, 'clearMcaaToken');

      const credentialsServiceStub = TestBed.inject(MepCredentialService);
      spyOnProperty(credentialsServiceStub, 'logoutUrl').and.returnValue('logout-url');
      spyOnProperty(credentialsServiceStub, 'redirectUrl').and.returnValue('redirect_uri');

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: new LogoutSuccess(<any>{}) });

      subject.loggedOut$.subscribe(() => {
        expect(mcaaFacade.clearMcaaToken).toHaveBeenCalled();
        expect(routerSpy).toHaveBeenCalledWith([
          'externalRedirect',
          { externalUrl: 'logout-url?id_token_hint=undefined&post_logout_redirect_uri=redirect_uri' },
        ]);
        done();
      });
      getTestScheduler().flush();
    });

    it('should redirect to api error on customer load error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerLoadError: CustomerLoadError = new CustomerLoadError('id');
      actions$ = hot('a', { a: customerLoadError });

      const subject = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error on customer select error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const customerSelectError: CustomerSelectedError = new CustomerSelectedError('id');
      actions$ = hot('a', { a: customerSelectError });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on license load error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const licenseLoadError: LicenseLoadError = new LicenseLoadError('id');
      actions$ = hot('a', { a: licenseLoadError });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on feature flag error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      const featureFlagError: FeatureFlagError = new FeatureFlagError();
      actions$ = hot('a', { a: featureFlagError });

      const subject = TestBed.inject(LoginOrchestrationEffects);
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

      const subject = TestBed.inject(LoginOrchestrationEffects);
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

      const subject = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.createTrialError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['licenseExpired']);
    });
  });

  it('should navigate to the correct home path on SameCustomerSelection action when featureProjects$ is false', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(false);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: [new SameCustomerSelection(), false] }));
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  it('should navigate to the correct home path on SameCustomerSelection action when featureProjects$ is true', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(true);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: [new SameCustomerSelection(), true] }));
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should dispatch CustomerSelected on NewCustomerSelection action', () => {
    const customer = <any>{ accountId: '1234' };
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
  });

  it('should dispatch RequestTrial on NoCustomerAvailable action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new NoCustomerAvailable() });

    expect(subject.requestTrial$).toBeObservable(hot('a', { a: new RequestTrial() }));
  });

  it('should redirect to customers page on request trial success', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new TrialRequestSuccess() });

    expect(subject.trialRequestSuccess$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['customers']);
  });

  it('should dispatch CheckoutLicense on TermsActions.userHasAcceptedTerms action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new CheckoutLicense('sku') }));
  });

  it('should dispatch CheckoutLicense on TermsActions.acceptedTermsSuccess action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: new CheckoutLicense('sku') }));
  });

  it('should dispatch ClearCompanySettings on LicenseCheckedOut action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new LicenseCheckedOut(<any>{}) });

    expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: new ClearCompanySettings() }));
  });

  it('should dispatch GetSession on ClearCompanySettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new ClearCompanySettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch RequestInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: new SessionAcquired() });
    expect(subject.fetchFlags$).toBeObservable(
      hot('(a)', {
        a: new RequestInitialFeatureFlags(),
      })
    );
  });

  it('should redirect to region page on SelectRegionForCompanySettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SelectRegionForCompanySettings() });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  it('should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup and UpdateCompanySettingsLoading on CompanySettingsSaved action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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

  it('should navigate to the correct home path on navigateToHome action when featureProjects$ is true', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(true);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

    expect(subject.navigateToHome$).toBeObservable(hot('a', { a: new UpdateCompanySettingsLoading(false) }));
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should navigate to the correct home path on navigateToHome action when featureProjects$ is false', () => {
    const licenseFacadeStub = TestBed.inject(LicenseFacade);
    licenseFacadeStub.featureProjects$ = of(false);
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

    expect(subject.navigateToHome$).toBeObservable(hot('a', { a: new UpdateCompanySettingsLoading(false) }));
    expect(routerSpy).toHaveBeenCalledWith(['estimates']);
  });

  describe('loadAnnotationsTemplateSuccess$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadAnnotationsTemplateSuccess action', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplateSuccess(<any>{}) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loadAnnotationsTemplateSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('loadAnnotationsTemplateError$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadAnnotationsTemplateError action', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplateError(<any>{}) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loadAnnotationsTemplateError$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('loadScales$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadScalesSuccess action', () => {
      actions$ = hot('a', { a: ScalesActions.loadScalesSuccess(<any>{}) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.LoadScales$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadScalesError action', () => {
      actions$ = hot('a', { a: ScalesActions.loadScalesError() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.LoadScales$).toBeObservable(
        hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
      );
    });
  });

  describe('featureFlagsByGroupSuccess$', () => {
    it('should dispatch loadWbsReferenceData action', () => {
      actions$ = hot('a', { a: new FeatureFlagsByGroupSuccess(<any>{ TruEst_FeatureFlag: true }) });
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.featureFlagsByGroupSuccess$).toBeObservable(hot('a', { a: WbsActions.loadWbsReferenceData() }));
    });
  });

  describe('loadWbsReferenceDataSuccess$', () => {
    it('should dispatch doWorkBehindFeatureFlag action', () => {
      actions$ = hot('a', { a: WbsActions.loadWbsReferenceDataSuccess(<any>{}) });
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loadWbsReferenceDataSuccess$).toBeObservable(
        hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() })
      );
    });
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerClaimAdded action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new CustomerClaimAdded('sku') });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku') })
    );
  });

  it('should dispatch LoadCompanySettings on InitialFeatureFlagSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new InitialFeatureFlagSuccess(<any>{}) });

    expect(subject.loadSettings$).toBeObservable(hot('a', { a: new LoadCompanySettings() }));
  });

  it('should redirect to eula page on TermsActions.userNeedToAcceptTerms action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userNeedsToAcceptTerms });

    expect(subject.navigateEulaPage$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['eula']);
  });

  it('should dispatch a ClearCustomerState and ClearLicenseState action after the token has been set', () => {
    actions$ = hot('a', { a: new SetToken(<any>{}) });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.setToken$).toBeObservable(hot('(ab)', { a: new ClearCustomerState(), b: new ClearLicenseState() }));
  });

  it('should dispatch a NavigateToCustomer action after the customer state has been cleared', () => {
    actions$ = hot('a', { a: new ClearCustomerState() });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    expect(subject.clearCustomerState$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToCustomers() }));
  });

  describe('updateSettingsWithCustomerWbsForest$', () => {
    it('should dispatch SaveCompanyWbsForest', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ estimationSettings: null });

      const treeResponse: WbsTreeResponse = <any>{
        id: '1234',
        forestId: 'testForestId',
      };
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'testForestId',
      };
      const expectedCompanySettings: CompanySettings = <any>{ estimationSettings: estimationSettings };

      actions$ = hot('a', {
        a: WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse, additionalTreesToCreate: [] }),
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.updateSettingsWithCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: new SaveCompanyWbsForest(expectedCompanySettings),
        })
      );
    });
  });

  describe('updateWbsForestAndAdditionalTrees$', () => {
    it('should dispatch SaveCompanyWbsForest', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.companySettings$ = of(<any>{ estimationSettings: null });

      const forestId = 'testForestId';
      const existingTree: WbsTreeResponse = <any>{
        id: '1234',
        forestId: forestId,
      };
      const estimationSettings: EstimationSettings = {
        wbsForestId: forestId,
      };
      const expectedCompanySettings: CompanySettings = <any>{ estimationSettings: estimationSettings };

      actions$ = hot('a', {
        a: WbsActions.updateWbsForestAndTrees({
          forestId: forestId,
          additionalTreeIdNameList: [{ treeId: '1', treeName: 'test' }],
          existingTrees: [existingTree],
        }),
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.updateWbsForestAndAdditionalTrees$).toBeObservable(
        hot('a', {
          a: new SaveCompanyWbsForest(expectedCompanySettings),
        })
      );
    });
  });

  describe('setCustomerTrees$', () => {
    it('should dispatch checkNextActionWithFeatureFlag action on WbsActions.createAdditionalTreesForForestSuccess', () => {
      actions$ = hot('a', { a: WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: [] }) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag action on WbsActions.setCustomerTrees', () => {
      actions$ = hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: [] }) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag action on WbsActions.additionalTreesForForestChecked', () => {
      actions$ = hot('a', { a: WbsActions.additionalTreesForForestChecked() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('sendGainSightInfo', () => {
    it('should setup the gain sight with customer details and set the first name and last name with values from the token', () => {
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
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      spyOn(subject, '_jwt_decode').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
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

    it('should setup the gain sight with customer details and set the first name and last name with values from the token claims', () => {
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
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
      };
      spyOn(subject, '_jwt_decode').and.returnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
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
    it('should setup the gain sight with customer details and set the first name and last name to unknown', () => {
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
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      spyOn(subject, '_jwt_decode').and.throwError('error');

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          jasmine.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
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
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.navigateToCustomers() });

      expect(subject.navigateToCustomers$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['customers']);
    });
  });

  describe('loginIsValid$', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToHome() }));
    });
  });

  describe('saveCompanyWbsForestSuccess$', () => {
    it('should dispatch checkAdditionalTreesForForest on SaveCompanyWbsForestSuccess action', () => {
      actions$ = hot('a', {
        a: new SaveCompanyWbsForestSuccess(<any>{}),
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.mcaaAuthenticationTokenNotFound$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('userSettings$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on LoadUserSettingsSuccess action', () => {
      actions$ = hot('a', {
        a: SettingsActions.LoadUserSettingsSuccess,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.userSettings$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on LoadUserSettingsFailure action', () => {
      actions$ = hot('a', {
        a: SettingsActions.LoadUserSettingsFailure,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.userSettings$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('loadSymbolPoints$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadsymbolPointsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsSuccess,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSymbolPointsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSymbolPointsFailure,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loadSymbolPoints$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  describe('LoadSelectedSymbolPointIds$', () => {
    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsSuccess action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsSuccess,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.LoadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });

    it('should dispatch checkNextActionWithFeatureFlag on loadSelectedSymbolPointIdsFailure action', () => {
      actions$ = hot('a', {
        a: SymbolPointsActions.loadSelectedSymbolPointIdsFailure,
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.LoadSelectedSymbolPointIds$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.checkNextActionWithFeatureFlag(),
        })
      );
    });
  });

  it('should dispatch checkNextActionWithFeatureFlag on doWorkBehindFeatureFlag action', () => {
    actions$ = hot('a', { a: OrchestrationActions.doWorkBehindFeatureFlag() });
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    expect(subject.doWorkBehindFeatureFlag$).toBeObservable(
      hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() })
    );
  });

  describe('handleWorkBehindFeatureFlag$', () => {
    it('should dispatch executeActionWithFeatureFlag on checkNextActionWithFeatureFlag action when an action with feature flag is not executed', () => {
      actions$ = hot('a', { a: OrchestrationActions.checkNextActionWithFeatureFlag() });

      const orchestrationFacade: OrchestrationFacade = TestBed.inject(OrchestrationFacade);
      const actionWithFeatureFlag: ActionWithFeatureFlag = {
        action: <any>{},
        flag: 'Flag',
        isExecuted: false,
      };
      spyOnProperty(orchestrationFacade, 'actionsWithFeatureFlag$').and.returnValue(of([actionWithFeatureFlag]));
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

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

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.workBehindFeatureFlagDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.loginAndCustomerSetupDone(),
        })
      );
    });
  });

  describe('loginAndCustomerSetupDone$', () => {
    it('should dispatch navigateToHome on loginAndCustomerSetupDone action', () => {
      actions$ = hot('a', {
        a: OrchestrationActions.loginAndCustomerSetupDone(),
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.loginAndCustomerSetupDone$).toBeObservable(
        hot('a', {
          a: OrchestrationActions.navigateToHome(),
        })
      );
    });
  });
});
