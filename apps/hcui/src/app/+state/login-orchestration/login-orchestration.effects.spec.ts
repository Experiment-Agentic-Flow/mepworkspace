import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import {
  updateApplicationForWbs,
  updateApplicationForWbsSuccess,
} from '@hcworkspace/hcui/application-settings/data-access';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import {
  AuthorizationClaims,
  GetSession,
  LoginIsValid,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import * as OrchestrationActions from '../orchestration.actions';
import { OrchestrationFacade } from '../orchestration.facade';
import { ActionWithFeatureFlag } from '../orchestration.reducer';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('LoginOrchestrationEffects', () => {
  let actions$;
  let router: Router;
  let mepCredentialService: MepCredentialService;
  let tokenParserService: TokenParserService;
  let customerFacadeStub: CustomerFacade;
  let mcaaFacadeStub: McaaFacade;
  let appSettingsFacadeStub: ApplicationSettingsFacade;
  let aptrinsicServiceStub: AptrinsicService;
  let orchestrationFacadeStub: OrchestrationFacade;
  let licenseFacadeStub: LicenseFacade;
  let featureFlagsApiStub: FeatureFlagsApi;
  let activatedRoute: ActivatedRoute;

  beforeEach(() => {
    router = MockService(Router);
    spyOnAllFunctions(router);

    mepCredentialService = MockService(MepCredentialService, {
      get logoutUrl() {
        return '';
      },
      get redirectUrl() {
        return '';
      },
    });
    spyOnAllFunctions(mepCredentialService);

    tokenParserService = MockService(TokenParserService);
    spyOnAllFunctions(tokenParserService);

    customerFacadeStub = MockService(CustomerFacade, {
      get sku$() {
        return EMPTY;
      },
      customer$: EMPTY,
    });
    spyOnAllFunctions(customerFacadeStub);

    mcaaFacadeStub = MockService(McaaFacade);
    spyOnAllFunctions(mcaaFacadeStub);

    appSettingsFacadeStub = MockService(ApplicationSettingsFacade, {
      applicationSettings$: of(),
    });
    spyOnAllFunctions(appSettingsFacadeStub);

    aptrinsicServiceStub = MockService(AptrinsicService);
    spyOnAllFunctions(aptrinsicServiceStub)

    orchestrationFacadeStub = MockService(OrchestrationFacade, {
      get actionsWithFeatureFlag$() {
        return EMPTY;
      }
    });
    spyOnAllFunctions(orchestrationFacadeStub);

    licenseFacadeStub = MockService(LicenseFacade, {
      license$: EMPTY,
    });
    spyOnAllFunctions(licenseFacadeStub);

    featureFlagsApiStub = MockService(FeatureFlagsApi, {
      get featureFlagData$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(featureFlagsApiStub);

    activatedRoute = MockService(ActivatedRoute);
    spyOnAllFunctions(activatedRoute);

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useValue: router },
        { provide: MepCredentialService, useValue: mepCredentialService },
        { provide: MepAuthenticateFacade, useValue: <any>{} },
        { provide: LicenseFacade, useValue: licenseFacadeStub },
        { provide: CustomerFacade, useValue: customerFacadeStub },
        { provide: McaaFacade, useValue: mcaaFacadeStub },
        { provide: ApplicationSettingsFacade, useValue: appSettingsFacadeStub },
        { provide: AptrinsicService, useValue: aptrinsicServiceStub },
        { provide: TokenParserService, useValue: tokenParserService },
        { provide: OrchestrationFacade, useValue: orchestrationFacadeStub },
        { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },
        { provide: ActivatedRoute, useValue: activatedRoute },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  describe('Redirects', () => {
    it('should redirect to api error page on load license failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: LicenseActions.loadLicenseFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      subject.userAccessError$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      });
    });

    it('should redirect to api error on load customers to select failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: CustomerActions.LoadCustomersToSelectFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.userAccessError$).toBeObservable(actions$);
      subject.userAccessError$.subscribe(() => { 
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      });
    });

    it('should redirect to api error page on load feature flags failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: FeatureFlagsActions.loadFeatureFlagsFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      subject.applicationSettingsError$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      });
    });

    it('should redirect to api error page on application settings failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      actions$ = hot('a', { a: ApplicationSettingsActionTypes.applicationSettingsFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      subject.applicationSettingsError$.subscribe(() => { 
        expect(routerSpy).toHaveBeenCalledWith(['apiError']);
      });
    });
  });

  it('should navigate to the correct home path on SameCustomerSelection action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
    subject.sameCustomerSelection$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['all-estimates']);
    });
  });

  it('should redirect to invalid license page on NoCustomerAvailable action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

    expect(subject.invalidLicense$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
    subject.invalidLicense$.subscribe(() =>{
      expect(routerSpy).toHaveBeenCalledWith(['invalidLicense']);
    });
  });

  it('should dispatch CustomerSelected on NewCustomerSelection action', () => {
    const customer = <any>{ accountId: '1234' };
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer: customer }) });

    expect(subject.customerSelection$).toBeObservable(
      hot('a', { a: CustomerActions.CustomerSelected({ customer: customer }) })
    );
  });

  it('should dispatch clearApplicationSettings on TermsActions.userHasAcceptedTerms action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'sku$', 'get').mockReturnValue(of('sku'));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch clearApplicationSettings on TermsActions.acceptedTermsSuccess action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'sku$', 'get').mockReturnValue(of('sku'));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch loadInitialFeatureFlags, RequestLoadUserSettings, loadScales, initializeLayersForest, loadCompanyStyles on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(
      hot('(abcdef)', {
        a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
        d: LayersActions.initializeLayersForest(),
        e: LayersActions.initializeLayerTemplatesForest(),
        f: loadCompanyStyles(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const settings: ApplicationSettings = {} as ApplicationSettings;

    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }),
    });

    expect(subject.selectRegion$).toBeObservable(actions$);
    subject.selectRegion$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['region']);
     });
  });

  describe('fetchFlagsByRegionAndCustomerId', () => {
    describe('saveApplicationSettingsSuccess', () => {
      it(`should dispatch
            SendGainsightInfo,
            LoadFeatureFlagsByGroups,
            UpdateCompanySettingsLoading`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const trimbleLicense = {
          accountId: 'account-id',
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        const payload = 'UK';
        actions$ = hot('a', {
          a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({
            applicationSettings: { region: payload } as ApplicationSettings,
          }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegionAndCustomerId$).toBeObservable(
          hot('(abc)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: FeatureFlagsActions.loadFeatureFlagsByGroups({
              groups: [payload, trimbleLicense.accountId],
              applicationSpecificFeatureFlags: null,
            }),
            c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
          })
        );
      });
    });

    describe('loadApplicationSettingsSuccess', () => {
      it(`should dispatch
            SendGainsightInfo,
            LoadFeatureFlagsByGroups,
            UpdateCompanySettingsLoading`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const trimbleLicense = {
          accountId: 'account-id',
        } as TrimbleLicense;
        licenseFacade.license$ = of(trimbleLicense);

        const payload = 'UK';
        actions$ = hot('a', {
          a: ApplicationSettingsActionTypes.loadApplicationSettingsSuccess({
            applicationSettings: { region: payload } as ApplicationSettings,
          }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegionAndCustomerId$).toBeObservable(
          hot('(abc)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: FeatureFlagsActions.loadFeatureFlagsByGroups({
              groups: [payload, trimbleLicense.accountId],
              applicationSpecificFeatureFlags: null,
            }),
            c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
          })
        );
      });
    });
  });

  describe('navigateToHome$', () => {
    it('should navigate to the correct home path on navigateToHome action', () => {
      const activatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot = <any>{
        queryParams: {},
      };
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

      expect(subject.navigateToHome$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      subject.navigateToHome$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['all-estimates']);
       });
    });

    it('should navigate to the create-estimate path if the returnUrl contains create-estimate', () => {
      const activatedRoute = TestBed.inject(ActivatedRoute);
      activatedRoute.snapshot = <any>{
        queryParams: { returnUrl: '/project_id/estimates/create-estimate?id=12345&name=test@number=678910' },
      };
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigateByUrl').mock;
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

      expect(subject.navigateToHome$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      subject.navigateToHome$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith('/project_id/estimates/create-estimate?id=12345&name=test@number=678910');
      });
    });
  });

  describe('featureFlagsByGroupSuccess$', () => {
    it('should dispatch loadWbsReferenceData action', () => {
      actions$ = hot('a', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroupSuccess({ flags: <any>{ TruEst_FeatureFlag: true } }),
      });
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.featureFlagsByGroupSuccess$).toBeObservable(hot('a', { a: WbsActions.loadWbsReferenceData() }));
    });
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus with sku and getByTag payload on loadLicenseSuccess action', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const sku = 'sku';
    customerFacade.customer$ = of(<any>{ sku: sku });

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const getByTag = true;

    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: <any>{} }) });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus(sku, getByTag) })
    );
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: <any>{} }) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  describe('updateSettingsWithCustomerWbsForest$', () => {
    it('should dispatch UpdateCompanyWbsForest', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ estimationSettings: null });

      const treeResponse: WbsTreeResponse = <any>{
        id: '1234',
        forestId: 'testForestId',
      };
      const estimationSettings: EstimationSettings = {
        wbsForestId: 'testForestId',
      };
      const expectedApplicationSettings: ApplicationSettings = <any>{ estimationSettings: estimationSettings };

      actions$ = hot('a', {
        a: WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: treeResponse, additionalTreesToCreate: [] }),
      });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.updateSettingsWithCustomerWbsForest$).toBeObservable(
        hot('a', {
          a: updateApplicationForWbs({ applicationSettings: expectedApplicationSettings }),
        })
      );
    });
  });

  describe('updateWbsForestAndAdditionalTrees$', () => {
    it('should dispatch UpdateCompanyWbsForest', () => {
      const appSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.applicationSettings$ = of(<any>{ estimationSettings: null });

      const forestId = 'testForestId';
      const existingTree: WbsTreeResponse = <any>{
        id: '1234',
        forestId: forestId,
      };
      const estimationSettings: EstimationSettings = {
        wbsForestId: forestId,
      };
      const expectedApplicationSettings: ApplicationSettings = <any>{ estimationSettings: estimationSettings };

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
          a: updateApplicationForWbs({ applicationSettings: expectedApplicationSettings }),
        })
      );
    });
  });

  describe('setCustomerTrees$', () => {
    it('should dispatch doWorkBehindFeatureFlag action on WbsActions.createAdditionalTreesForForestSuccess', () => {
      actions$ = hot('a', { a: WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: [] }) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.doWorkBehindFeatureFlag(),
        })
      );
    });

    it('should dispatch doWorkBehindFeatureFlag action on WbsActions.setCustomerTrees', () => {
      actions$ = hot('a', { a: WbsActions.setCustomerTrees({ customerTrees: [] }) });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.doWorkBehindFeatureFlag(),
        })
      );
    });

    it('should dispatch doWorkBehindFeatureFlag action on WbsActions.additionalTreesForForestChecked', () => {
      actions$ = hot('a', { a: WbsActions.additionalTreesForForestChecked() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.setCustomerTrees$).toBeObservable(
        hot('(a)', {
          a: OrchestrationActions.doWorkBehindFeatureFlag(),
        })
      );
    });
  });

  describe('sendGainSightInfo', () => {
    it(`should setup the Gainsight with customer details and set the first name and last name with values from the token
    and set isElectricalUser and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: 'test',
            lastName: 'test2',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            estimationmepSku: 'productSku',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          expect.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name with null if token claims
      family_name and given_name are null and set isElectricalUser to true and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue(tokenValue);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: null,
            lastName: null,
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            RegionNameCustom: 'region',
            BrowserLanguage: getBrowserCultureLang(),
            isElectricalUser: true,
            isMechanicalUser: true,
          }),
          expect.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
      });
    });

    it(`should setup the Gainsight  with customer details and set the first name and last name to unknown
    and set isElectricalUser to true and isMechanicalUser to true`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      jest.spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      jest.spyOn(tokenParserService, 'decodeJwtClaims').mockReturnValue({ error: 'error' } as AuthorizationClaims);

      actions$ = hot('a', { a: OrchestrationActions.sendGainsightInfo() });

      subject.sendGainSightInfo$.subscribe(() => {
        expect(aptrinsicService.aptrinsicIdentify).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: 'unknown',
            lastName: 'unknown',
            id: 'uuid',
            email: 'email',
            subscriptionId: 'productSku',
            estimationmepSku: 'productSku',
            RegionNameCustom: 'region',
            isElectricalUser: true,
            isMechanicalUser: true,
            BrowserLanguage: getBrowserCultureLang(),
          }),
          expect.objectContaining({
            id: 'accountId',
            name: 'accountName',
            Program: 'sku',
          })
        );
      });
    });
  });

  describe('loginIsValid$', () => {
    it('should dispatch an action to redirect to estimates if the user is authenticated', () => {
      actions$ = hot('a', { a: new LoginIsValid() });
      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.loginIsValid$).toBeObservable(hot('a', { a: OrchestrationActions.navigateToHome() }));
    });
  });

  describe('updateApplicationForWbsSuccess$', () => {
    it('should dispatch checkAdditionalTreesForForest on UpdateCompanyWbsForestSuccess action', () => {
      actions$ = hot('a', {
        a: updateApplicationForWbsSuccess(<any>{}),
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
      jest.spyOn(orchestrationFacade, 'actionsWithFeatureFlag$', 'get').mockReturnValue(of([actionWithFeatureFlag]));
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
      jest.spyOn(orchestrationFacade, 'actionsWithFeatureFlag$', 'get').mockReturnValue(of(actionsWithFeatureFlag));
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

      const featureFlagsApi: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);

      jest.spyOn(featureFlagsApi, 'featureFlagData$', 'get').mockReturnValue(of(<any>{ Test_Flag: true }));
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

      const featureFlagsApi: FeatureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'featureFlagData$', 'get').mockReturnValue(of(<any>{ Test_Flag: false }));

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

  it('should dispatch loadLicense with accountId and licenseType payload on CustomerSelected action', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    const customer: Customer = <any>{
      accountId: '1243',
      licenseType: LicenseType.EmsNamed,
    };
    customerFacade.customer$ = of(customer);

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer: customer }) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });
});
