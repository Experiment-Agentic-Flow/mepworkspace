import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  GetSession,
  MepAuthenticateFacade,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { FeatureFlagsActions } from '@hcworkspace/shared/feature-flags/data-access';
import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { TermsOfServiceCommands, TermsOfServiceEvents } from '@hcworkspace/shared/platform/terms-of-service/api';
import { DistributorService } from '@hcworkspace/sxui/manage-contractors/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { cold, hot } from 'jasmine-marbles';
import { TestObservable } from 'jasmine-marbles/src/test-observables';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import * as SxuiLoginOrchestrationActions from './login-orchestration.actions';
import { LoginOrchestrationEffects } from './login-orchestration.effects';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = {
      navigate: () => {},
    } as any;

    const customerFacadeStub = {
      get customer$() {
        return of();
      },
    } as any;

    const authenticateFacadeStub = {
      logout: () => {},
    } as any;

    const distributorServiceStub = MockService(DistributorService, <any>{});

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: DistributorService, useFactory: () => distributorServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to projects page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$ as TestObservable);
      expect(routerSpy).toHaveBeenCalledWith(['projects']);
    });
  });

  it('should dispatch CheckoutLicense on CustomerActions.CustomerSelected action', () => {
    const customer = { accountId: '1234' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = {
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    } as any;
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
  });

  it('should dispatch clearApplicationSettings on userHasAcceptedTerms event', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsOfServiceEvents.userHasAcceptedTerms() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch clearApplicationSettings on acceptedTermsSuccess event', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() });

    expect(subject.clearApplicationSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
    );
  });

  it('should dispatch initializeCustomerId on acceptedTermsSuccess event', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const distributorService = TestBed.inject(DistributorService);
    spyOn(distributorService, 'initializeCustomerId').and.returnValue(of({} as any));
    actions$ = hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() });

    expect(subject.initializeCustomerId$).toBeObservable(
      hot('a', { a: SxuiLoginOrchestrationActions.initializeCustomerIdSuccess() })
    );
  });

  it('should emit initializeCustomerIdFailure when an error occurs on acceptedTermsSuccess event', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const error = { message: 'Failed to initializeCustomerId', error: 'error' };
    actions$ = hot('a', { a: TermsOfServiceEvents.acceptedTermsSuccess() });

    const distributorService = TestBed.inject(DistributorService);
    spyOn(distributorService, 'initializeCustomerId').and.returnValue(cold('#', {}, error));

    expect(subject.initializeCustomerId$).toBeObservable(
      hot('(a)', {
        a: SxuiLoginOrchestrationActions.initializeCustomerIdFailure({ error }),
      })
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
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const settings: ApplicationSettings = {} as ApplicationSettings;

    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }),
    });

    expect(subject.selectRegion$).toBeObservable(actions$ as TestObservable);
    expect(routerSpy).toHaveBeenCalledWith(['region']);
  });

  it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.fetchFlagsByRegion$).toBeObservable(
      hot('(ab)', {
        a: FeatureFlagsActions.loadFeatureFlagsByGroup({ region: 'UK', applicationSpecificFeatureFlags: null }),
        b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
      })
    );
    expect(routerSpy).toHaveBeenCalledWith(['projects']);
  });

  it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(
      hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }) })
    );
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    const payload = FeatureFlagsData.initialFeatureData;

    actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should dispatch getAcceptanceTermsStatus command on LicenseActions.loadLicenseSuccess action with getByTag=true', () => {
    const customer = { id: '1234', sku: 'sku22' } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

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
      hot('a', { a: TermsOfServiceCommands.getAcceptanceTermsStatus('sku22', true) })
    );
  });
  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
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
