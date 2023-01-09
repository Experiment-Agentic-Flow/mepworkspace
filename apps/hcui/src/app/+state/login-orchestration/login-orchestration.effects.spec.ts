import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, of } from 'rxjs';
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
} from '@hcworkspace/hcui/hcui-license/data-access';
import {
  clearApplicationSettings,
  applicationSettingsFailure,
  ApplicationSettingsFacade,
  updateApplicationSettingsLoading,
  selectRegionForApplicationSettings,
  saveApplicationSettingsSuccess,
  loadApplicationSettings,
  loadApplicationSettingsSuccess,
} from '@hcworkspace/shared/application-settings/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { EstimationSettings } from '@hcworkspace/data-models/estimate-models';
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
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { getBrowserCultureLang } from '@ngneat/transloco';
import * as McaaActions from '@hcworkspace/hcui/mcaa/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import * as OrchestrationActions from '../orchestration.actions';
import { OrchestrationFacade } from '../orchestration.facade';
import { ActionWithFeatureFlag } from '../orchestration.reducer';
import * as SymbolPointsActions from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { loadScales } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import {
  saveApplicationWbsForest,
  saveApplicationWbsForestSuccess,
} from '@hcworkspace/hcui/application-settings/data-access';
import { AssembliesActions } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';

describe('LoginOrchestrationEffects', () => {
  let actions$;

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
      loginAuthViaTpaas() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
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
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    expect(effects).toBeTruthy();
  });

  describe('Redirects', () => {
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
        hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
      );
      expect(routerSpy).toHaveBeenCalledWith(['apiError']);
    });

    it('should redirect to api error page on application settings error', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');

      actions$ = hot('a', { a: applicationSettingsFailure });

      const subject = TestBed.inject(LoginOrchestrationEffects);
      expect(subject.applicationSettingsError$).toBeObservable(
        hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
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

  it('should navigate to the correct home path on SameCustomerSelection action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SameCustomerSelection() });

    expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: new SameCustomerSelection() }));
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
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

  it('should dispatch CustomerSelected on NewCustomerSelection action', () => {
    const customer = <any>{ accountId: '1234' };
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new NewCustomerSelection(customer) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: new CustomerSelected(customer) }));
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

  it('should dispatch clearApplicationSettings on LicenseCheckedOut action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new LicenseCheckedOut(<any>{}) });

    expect(subject.clearCompanySettings$).toBeObservable(hot('a', { a: clearApplicationSettings() }));
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: clearApplicationSettings() });

    expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch RequestInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: new SessionAcquired() });
    expect(subject.fetchFlags$).toBeObservable(
      hot('(abc)', {
        a: new RequestInitialFeatureFlags(),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: selectRegionForApplicationSettings() });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  describe('fetchFlagsByRegion', () => {
    describe('saveApplicationSettingsSuccess', () => {
      it('should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup, UpdateCompanySettingsLoading and createFolderStructure when have TruEst_AccessCraftTable and FEA-MEP-CRAFTTABLE', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const featureFlagData$ = of({ TruEst_AccessCraftTable: true } as FeatureToggleData);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

        const trimbleLicense = {
          features: ['FEA-MEP-CRAFTTABLE'],
        } as TrimbleLicense;

        licenseFacade.license$ = of(trimbleLicense);

        const payload = 'UK';
        actions$ = hot('a', {
          a: saveApplicationSettingsSuccess({ applicationSettings: { region: payload } as ApplicationSettings }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegion$).toBeObservable(
          hot('(abcd)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: new LoadFeatureFlagsByGroup(payload),
            c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            d: AssembliesActions.createFolderStructure(),
          })
        );
      });

      [
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE' },
        { featureFlag: true, feature: 'FEA-MEP-CORE' },
        { featureFlag: false, feature: 'FEA-MEP-CORE' },
      ].forEach((testCase) => {
        it(`should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup, UpdateCompanySettingsLoading when TruEst_AccessCraftTable is on ${testCase.featureFlag} and feature is ${testCase.feature}`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);

          const featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
          spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

          const trimbleLicense = {
            features: [testCase.feature],
          } as TrimbleLicense;
          licenseFacade.license$ = of(trimbleLicense);

          const payload = 'UK';
          actions$ = hot('a', {
            a: saveApplicationSettingsSuccess({ applicationSettings: { region: payload } as ApplicationSettings }),
          });

          const subject = TestBed.inject(LoginOrchestrationEffects);

          expect(subject.fetchFlagsByRegion$).toBeObservable(
            hot('(abc)', {
              a: OrchestrationActions.sendGainsightInfo(),
              b: new LoadFeatureFlagsByGroup(payload),
              c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            })
          );
        });
      });
    });

    describe('loadApplicationSettingsSuccess', () => {
      it('should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup, UpdateCompanySettingsLoading and createFolderStructure when TruEst_AccessCraftTable is on true and feature is FEA-MEP-CRAFTTABLE', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);

        const featureFlagData$ = of({ TruEst_AccessCraftTable: true } as FeatureToggleData);
        spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);
        const trimbleLicense = {
          features: ['FEA-MEP-CRAFTTABLE'],
        } as TrimbleLicense;
        licenseFacade.license$ = of(trimbleLicense);

        const payload = 'UK';
        actions$ = hot('a', {
          a: loadApplicationSettingsSuccess({ applicationSettings: { region: payload } as ApplicationSettings }),
        });

        const subject = TestBed.inject(LoginOrchestrationEffects);

        expect(subject.fetchFlagsByRegion$).toBeObservable(
          hot('(abcd)', {
            a: OrchestrationActions.sendGainsightInfo(),
            b: new LoadFeatureFlagsByGroup(payload),
            c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
            d: AssembliesActions.createFolderStructure(),
          })
        );
      });

      [
        { featureFlag: false, feature: 'FEA-MEP-CRAFTTABLE' },
        { featureFlag: true, feature: 'FEA-MEP-CORE' },
      ].forEach((testCase) => {
        it(`should dispatch SendGainsightInfo, LoadFeatureFlagsByGroup, UpdateCompanySettingsLoading when TruEst_AccessCraftTable is on ${testCase.featureFlag} and feature is ${testCase.feature}`, () => {
          const licenseFacade = TestBed.inject(LicenseFacade);

          const featureFlagData$ = of({ TruEst_AccessCraftTable: testCase.featureFlag } as FeatureToggleData);
          spyOnProperty(licenseFacade, 'featureFlagData$').and.returnValue(featureFlagData$);

          const trimbleLicense = {
            features: [testCase.feature],
          } as TrimbleLicense;
          licenseFacade.license$ = of(trimbleLicense);

          const payload = 'UK';
          actions$ = hot('a', {
            a: loadApplicationSettingsSuccess({ applicationSettings: { region: payload } as ApplicationSettings }),
          });

          const subject = TestBed.inject(LoginOrchestrationEffects);

          expect(subject.fetchFlagsByRegion$).toBeObservable(
            hot('(abc)', {
              a: OrchestrationActions.sendGainsightInfo(),
              b: new LoadFeatureFlagsByGroup(payload),
              c: updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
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
      hot('a', { a: updateApplicationSettingsLoading({ isApplicationSettingsPending: false }) })
    );
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  describe('featureFlagsByGroupSuccess$', () => {
    it('should dispatch loadWbsReferenceData action', () => {
      actions$ = hot('a', { a: new FeatureFlagsByGroupSuccess(<any>{ TruEst_FeatureFlag: true }) });
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.featureFlagsByGroupSuccess$).toBeObservable(hot('a', { a: WbsActions.loadWbsReferenceData() }));
    });
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus with sku and getByTag payload on CustomerClaimAdded action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const sku = 'sku';
    const getByTag = true;

    actions$ = hot('a', { a: new CustomerClaimAdded(sku) });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus(sku, getByTag) })
    );
  });

  it('should dispatch LoadCompanySettings on InitialFeatureFlagSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new InitialFeatureFlagSuccess(<any>{}) });

    expect(subject.loadSettings$).toBeObservable(hot('a', { a: loadApplicationSettings() }));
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
    it(`should setup the Gainsight  with customer details and set the first name and last name with values from the token 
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
});
