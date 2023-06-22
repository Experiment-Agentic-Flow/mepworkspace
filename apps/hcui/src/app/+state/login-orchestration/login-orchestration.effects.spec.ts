import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of } from 'rxjs';
import { hot, getTestScheduler } from 'jasmine-marbles';
import {
  CustomerActions,
  LicenseActions,
  CustomerFacade,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { Router } from '@angular/router';
import { EstimationSettings } from '@hcworkspace/data-models/estimate-models';
import {
  saveApplicationWbsForest,
  saveApplicationWbsForestSuccess,
} from '@hcworkspace/hcui/application-settings/data-access';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';
import { WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import {
  GetSession,
  LoginIsValid,
  MepAuthenticateFacade,
  MepCredentialService,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as LayersAction from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { loadCompanyStyles } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import * as OrchestrationActions from '../orchestration.actions';
import { OrchestrationFacade } from '../orchestration.facade';
import { ActionWithFeatureFlag } from '../orchestration.reducer';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { AssembliesActions, AssembliesHelper } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Customer, TrimbleLicense, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { MockService } from 'ng-mocks';

describe('LoginOrchestrationEffects', () => {
  let actions$;
  let assembliesHelper: AssembliesHelper;

  beforeEach(() => {
    assembliesHelper = MockService(AssembliesHelper);
    spyOnAllFunctions(assembliesHelper);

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
      loginAuthViaTpaas() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
    };

    const customerFacadeStub = <any>{
      get sku$() {
        return EMPTY;
      },
      customer$: EMPTY,
    };

    const mcaaFacadeStub = {
      authenticateMcaaTokenWithExistingDetails() {},
      clearMcaaToken() {},
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      applicationSettings$: of(),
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
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: OrchestrationFacade, useFactory: () => orchestrationFacadeStub },
        { provide: AssembliesHelper, useValue: assembliesHelper },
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
      const routerSpy = spyOn(router, 'navigate');

      actions$ = hot('a', { a: LicenseActions.loadLicenseFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error on load customers to select failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      actions$ = hot('a', { a: CustomerActions.LoadCustomersToSelectFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.userAccessError$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on load feature flags failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      actions$ = hot('a', { a: LicenseActions.loadFeatureFlagsFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on application settings failure', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      actions$ = hot('a', { a: ApplicationSettingsActionTypes.applicationSettingsFailure({ error: '' }) });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
        })
      );
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });
  });

  it('should navigate to the correct home path on SameCustomerSelection action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should redirect to invalid license page on NoCustomerAvailable action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

    expect(subject.invalidLicense$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
    expect(routerSpy).toHaveBeenCalledWith(['invalidLicense']);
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
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch clearApplicationSettings on TermsActions.acceptedTermsSuccess action', () => {
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'sku$').and.returnValue(of('sku'));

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
      hot('(abcde)', {
        a: LicenseActions.loadInitialFeatureFlags(),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
        d: LayersAction.initializeLayersForest(),
        e: loadCompanyStyles(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const settings: ApplicationSettings = {} as ApplicationSettings;

    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }),
    });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  describe('fetchFlagsByRegion', () => {
    describe('saveApplicationSettingsSuccess', () => {
      it(`should dispatch
            SendGainsightInfo,
            LoadFeatureFlagsByGroup,
            UpdateCompanySettingsLoading and
            createFolderStructure when have
              TruEst_AccessCraftTable feature flag,
              FEA-MEP-CRAFTTABLE feature and have
              correct region and industries`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const featureFlagData$ = of({ TruEst_AccessCraftTable: true } as FeatureToggleData);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

        const trimbleLicense = {
          features: ['FEA-MEP-CRAFTTABLE'],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

        const payload = 'UK';
        actions$ = hot('a', {
          a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({
            applicationSettings: { region: payload } as ApplicationSettings,
          }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegion$).toBeObservable(
          hot('(abcd)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: LicenseActions.loadFeatureFlagsByGroup({ region: payload }),
            c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            d: AssembliesActions.createFolderStructure(),
          })
        );
      });

      it(`should dispatch
            SendGainsightInfo,
            LoadFeatureFlagsByGroup,
            UpdateCompanySettingsLoading and
            getRootFolders when have
            TruEst_CraftTableAssemblyTakeoff feature flag,
            other feature than FEA-MEP-CRAFTTABLE 
            and have correct region and industries`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const featureFlagData$ = of({ TruEst_CraftTableAssemblyTakeoff: true } as FeatureToggleData);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

        const trimbleLicense = {
          features: ['FEA-MEP-CORE'],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

        const payload = 'UK';
        actions$ = hot('a', {
          a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({
            applicationSettings: { region: payload } as ApplicationSettings,
          }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegion$).toBeObservable(
          hot('(abcd)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: LicenseActions.loadFeatureFlagsByGroup({ region: payload }),
            c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            d: AssembliesActions.getRootFolders(),
          })
        );
      });

      [
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', checkRegionWithIndustries: true },
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', checkRegionWithIndustries: false },
        { featureFlag: true, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: true },
        { featureFlag: true, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: false },
        { featureFlag: false, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: true },
        { featureFlag: false, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: false },
      ].forEach((testCase) => {
        it(`should dispatch
          SendGainsightInfo,
          LoadFeatureFlagsByGroup,
          UpdateCompanySettingsLoading when
          TruEst_AccessCraftTable is on ${testCase.featureFlag},
          feature is ${testCase.feature} and
          checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);

          const featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
          spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

          const trimbleLicense = {
            features: [testCase.feature],
          } as TrimbleLicense;
          licenseFacade.license$ = of(trimbleLicense);

          (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
            testCase.checkRegionWithIndustries
          );

          const payload = 'UK';
          actions$ = hot('a', {
            a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({
              applicationSettings: { region: payload } as ApplicationSettings,
            }),
          });

          const subject = TestBed.inject(LoginOrchestrationEffects);

          expect(subject.fetchFlagsByRegion$).toBeObservable(
            hot('(abc)', {
              a: OrchestrationActions.sendGainsightInfo(),
              b: LicenseActions.loadFeatureFlagsByGroup({ region: payload }),
              c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({
                isApplicationSettingsPending: true,
              }),
            })
          );
        });
      });
    });

    describe('loadApplicationSettingsSuccess', () => {
      it(`should dispatch
            SendGainsightInfo,
            LoadFeatureFlagsByGroup,
            UpdateCompanySettingsLoading and
            createFolderStructure when
              TruEst_AccessCraftTable is on true,
              feature is FEA-MEP-CRAFTTABLE and
              have correct region and industries `, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const featureFlagData$ = of({ TruEst_AccessCraftTable: true } as FeatureToggleData);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);
        const trimbleLicense = {
          features: ['FEA-MEP-CRAFTTABLE'],
        } as TrimbleLicense;
        licenseFacade.license$ = of(trimbleLicense);
        (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(true);

        const payload = 'UK';
        actions$ = hot('a', {
          a: ApplicationSettingsActionTypes.loadApplicationSettingsSuccess({
            applicationSettings: { region: payload } as ApplicationSettings,
          }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegion$).toBeObservable(
          hot('(abcd)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: LicenseActions.loadFeatureFlagsByGroup({ region: payload }),
            c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            d: AssembliesActions.createFolderStructure(),
          })
        );
      });

      [
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', checkRegionWithIndustries: true },
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE', checkRegionWithIndustries: false },
        { featureFlag: true, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: true },
        { featureFlag: true, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: false },
        { featureFlag: false, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: true },
        { featureFlag: false, feature: 'FEA-MEP-CORE', checkRegionWithIndustries: false },
      ].forEach((testCase) => {
        it(`should dispatch
          SendGainsightInfo,
          LoadFeatureFlagsByGroup,
          UpdateCompanySettingsLoading when
            TruEst_AccessCraftTable is on ${testCase.featureFlag},
            feature is ${testCase.feature} and
            checkIfSelectedRegionAndIndustriesAreSupported is ${testCase.checkRegionWithIndustries}`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);

          const featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
          spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

          const trimbleLicense = {
            features: [testCase.feature],
          } as TrimbleLicense;
          licenseFacade.license$ = of(trimbleLicense);
          (assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported as jasmine.Spy).and.returnValue(
            testCase.checkRegionWithIndustries
          );

          const payload = 'UK';
          actions$ = hot('a', {
            a: ApplicationSettingsActionTypes.loadApplicationSettingsSuccess({
              applicationSettings: { region: payload } as ApplicationSettings,
            }),
          });

          const subject = TestBed.inject(LoginOrchestrationEffects);

          expect(subject.fetchFlagsByRegion$).toBeObservable(
            hot('(abc)', {
              a: OrchestrationActions.sendGainsightInfo(),
              b: LicenseActions.loadFeatureFlagsByGroup({ region: payload }),
              c: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({
                isApplicationSettingsPending: true,
              }),
            })
          );
        });
      });
    });
  });

  it('should navigate to the correct home path on navigateToHome action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });

    expect(subject.navigateToHome$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: false }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  describe('featureFlagsByGroupSuccess$', () => {
    it('should dispatch loadWbsReferenceData action', () => {
      actions$ = hot('a', {
        a: LicenseActions.loadFeatureFlagsByGroupSuccess({ flags: <any>{ TruEst_FeatureFlag: true } }),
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

    actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({ flags: <any>{} }) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  describe('updateSettingsWithCustomerWbsForest$', () => {
    it('should dispatch SaveCompanyWbsForest', () => {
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
          a: saveApplicationWbsForest({ applicationSettings: expectedApplicationSettings }),
        })
      );
    });
  });

  describe('updateWbsForestAndAdditionalTrees$', () => {
    it('should dispatch SaveCompanyWbsForest', () => {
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
          a: saveApplicationWbsForest({ applicationSettings: expectedApplicationSettings }),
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
    and set isElectricalUser and isMechanicalUser based on the values in selectedIndustries`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Electrical', 'Mechanical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        given_name: 'test',
        family_name: 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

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
            isElectricalUser: true,
            isMechanicalUser: true,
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

    it(`should setup the Gainsight  with customer details and set the first name and last name with values from the token claims
      and set isElectricalUser to true and isMechanicalUser to false if selectedIndustries is Electrical`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Electrical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenValue = {
        family_name: null,
        given_name: null,
        'http://wso2.org/claims/firstname': 'test',
        'http://wso2.org/claims/lastname': 'test2',
      };
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.returnValue(tokenValue);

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
            BrowserLanguage: getBrowserCultureLang(),
            isElectricalUser: true,
            isMechanicalUser: false,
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

    it(`should setup the Gainsight  with customer details and set the first name and last name to unknown
    and set isElectricalUser to false and isMechanicalUser to true if selectedIndustries is set to Mechanical`, () => {
      const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
      mepAuthenticateFacade.sessionToken$ = of(<any>{ uuid: 'uuid', email: 'email', name: 'name' });
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.license$ = of(<any>{ productSku: 'productSku' });
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountId: 'accountId', accountName: 'accountName', sku: 'sku' });
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(<any>{
        region: 'region',
        industry: '',
        selectedIndustries: ['Mechanical'],
      });
      const aptrinsicService = TestBed.inject(AptrinsicService);
      spyOn(aptrinsicService, 'aptrinsicIdentify');
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
      const tokenParserService = TestBed.inject(TokenParserService);
      spyOn(tokenParserService, 'decodeJwtClaims').and.throwError('error');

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
            isElectricalUser: false,
            isMechanicalUser: true,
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
        a: saveApplicationWbsForestSuccess(<any>{}),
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
