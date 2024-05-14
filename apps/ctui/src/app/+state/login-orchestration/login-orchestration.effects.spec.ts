import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateFacade,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { CustomerActions, CustomerFacade, LicenseActions, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { EMPTY, of } from 'rxjs';

import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesActions as AssembliesActionsOld } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { MockService } from 'ng-mocks';
import { FeatureFlagsFacade } from '@hcworkspace/shared/feature-flags/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$;
  let featureFlagsMock: FeatureFlagsFacade;
  const applicationSpecificFeatureFlags: string[] = [
    'CT_TrimbleCreatorReplacement',
    'TruEst_HVAC',
    'TruEst_UKLicense'
  ];

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;
    const appSettingsFacadeStub: ApplicationSettingsFacade = {
      applicationSettings$: of(),
    } as any;

    const aptrinsicServiceStub = {
      aptrinsicIdentify: () => {},
    };

    const customerFacadeStub = {
      get sku$() {
        return '';
      },
      get customer$() {
        return of();
      },
    } as any;

    const authenticateFacadeStub = {
      logout: () => {},
    } as any;

    const tokenParserService = {
      decodeJwtClaims: () => {},
    };

    featureFlagsMock = MockService(FeatureFlagsFacade);
    featureFlagsMock.featureFlagData$ = of ({ } as FeatureFlagsData.FeatureToggleData);

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        { provide: FeatureFlagsFacade, useValue: featureFlagsMock },

        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to assemblies page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$);
      expect(subject.sameCustomerSelection$).toSatisfyOnFlush(() => {
        expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
      });
    });
  });

  it('should dispatch CheckoutLicense on CustomerActions.CustomerSelected action', () => {
    const customer = { accountId: '1234' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = {
      accountId: '123',
      accountName: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    } as Customer;
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
  });

  it('should dispatch clearApplicationSettings on TermsActions.userHasAcceptedTerms action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch clearApplicationSettings on TermsActions.acceptedTermsSuccess action', () => {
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

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
    expect(subject.loadSettings$).toBeObservable(
      hot('a', {
        a: ApplicationSettingsActionTypes.loadApplicationSettings(),
      })
    );
  });

  it('should redirect to region page on selectRegionForApplicationSettings action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const settings: ApplicationSettings = {} as ApplicationSettings;

    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }),
    });

    expect(subject.selectRegion$).toBeObservable(actions$);
    expect(subject.selectRegion$).toSatisfyOnFlush(() => {
      expect(routerSpy).toHaveBeenCalledWith(['region']);
    });
  });

  it('should dispatch updateApplicationSettingsLoading, loadFeatureFlagsByGroup and AssembliesActions.createFolderStructure on saveApplicationSettingsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(ab)', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroup({ region: 'UK', applicationSpecificFeatureFlags: applicationSpecificFeatureFlags }),
        b: AssembliesActionsOld.createFolderStructure(),
      })
    );
  });

  it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: applicationSpecificFeatureFlags }) }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const payload = FeatureFlagsData.initialFeatureData;

    actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should navigate to assemblies page on createFolderStructureSuccess action', () => {
    const foldersResponse = [
      {
        id: '123',
        path: 'Folder',
      },
      {
        id: '1234',
        path: 'Folder1',
      },
    ] as AssemblyFolder[];

    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: AssembliesActionsOld.createFolderStructureSuccess({ folders: foldersResponse }) });

    expect(subject.navigateToHome$).toBeObservable(actions$);
    expect(subject.navigateToHome$).toSatisfyOnFlush(() => {
      expect(routerSpy).toHaveBeenCalledWith(['assemblies']);
    });
  });

  it('should navigate to assemblies-new page on createFolderStructureSuccess action', () => {
    const foldersResponse = [
      {
        id: '123',
        path: 'Folder',
      },
      {
        id: '1234',
        path: 'Folder1',
      },
    ] as AssemblyFolder[];

    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const featureFlagsFacadeStub = TestBed.inject(FeatureFlagsFacade) as FeatureFlagsFacade;
    featureFlagsFacadeStub.featureFlagData$ = of ({
        CT_TrimbleCreatorReplacement: true,
      } as FeatureFlagsData.FeatureToggleData);
    const subject = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: AssembliesActionsOld.createFolderStructureSuccess({ folders: foldersResponse }) });

    expect(subject.navigateToHome$).toBeObservable(actions$);
    expect(subject.navigateToHome$).toSatisfyOnFlush(() => {
      expect(routerSpy).toHaveBeenCalledWith(['assemblies-new']);
    });
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on CustomerSelected action with getByTag payload set to true', () => {
    const customer = { id: '1234', sku: 'sku22' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const trimbleLicense: TrimbleLicense = {
      id: 'id-license',
      accountName: 'account-name',
      features: [],
      accountId: 'account-id',
      uuid: 'uuid',
      expires: new Date(),
      productSku: '',
    };

    actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });

    expect(subject.getAcceptanceTermsStatus$).toBeObservable(
      hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22', true) })
    );
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(a)', {
        a: LoginOrchestrationActions.sendGainsightInfo(),
      })
    );
  });
});
