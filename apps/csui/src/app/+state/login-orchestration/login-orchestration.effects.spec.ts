import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { ObservableWithSubscriptions } from 'jest-marbles/typings';
import { Observable, of } from 'rxjs';

import {
  GetSession,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import {FeatureFlagsActions} from '@hcworkspace/shared/feature-flags/data-access';

import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';

import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/platform/user-settings-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = {
      navigate: () => { },
    } as any;

    const customerFacadeStub = {
      get customer$() {
        return of();
      },
    } as any;

    const applicationSettingsFacadeStub = {
      buildApplicationSettingsByRegion: () => { },
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to home page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toSatisfyOnFlush(() => {
        expect(subject.sameCustomerSelection$).toBeObservable(actions$ as ObservableWithSubscriptions);
        expect(routerSpy).toHaveBeenCalledWith(['/home']);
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
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    } as any;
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

    actions$ = hot('a', { a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }) });

    expect(subject.selectRegion$).toSatisfyOnFlush(() => {
      expect(subject.selectRegion$).toBeObservable(actions$ as ObservableWithSubscriptions);
      expect(routerSpy).toHaveBeenCalledWith(['region']);
    });
  });

  it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
    });

    expect(subject.fetchFlagsByRegion$).toSatisfyOnFlush(() => {
      expect(subject.fetchFlagsByRegion$).toBeObservable(
        hot('(ab)', {
          a: FeatureFlagsActions.loadFeatureFlagsByGroup({ region: 'UK', applicationSpecificFeatureFlags: null } as any),
          b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
        })
      );
      expect(routerSpy).toHaveBeenCalledWith(['/home']);
    });
  });

  it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(
      hot('(ab)', { a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null}), b: new RequestLoadUserSettings() }));
  });

  it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.loadSettings$).toBeObservable(
      hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
    );
  });

  it('should dispatch TermsActions.getAcceptanceTermsStatus on LicenseActions.loadLicenseSuccess action with getByTag payload set to true', () => {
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

  describe('ensureHVACIndustryIsSelected$ effect', () => {
    it('should call buildApplicationSettingsByRegion on loadApplicationSettingsSuccess action if HVAC industry is not selected', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      jest.spyOn(applicationSettingsFacade, 'buildApplicationSettingsByRegion');

      const appSettings = {
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical]
      } as ApplicationSettings;

      actions$ = hot('a', {
        a: ApplicationSettingsActionTypes.loadApplicationSettingsSuccess({ applicationSettings: appSettings }),
      });

      subject.ensureHVACIndustryIsSelected$.subscribe();

      expect(subject.ensureHVACIndustryIsSelected$).toSatisfyOnFlush(() => {
        const expectedAppSettings = {
          selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.Electrical, DiscriminatorIndustry.HVAC]
        } as ApplicationSettings;

        expect(applicationSettingsFacade.buildApplicationSettingsByRegion).toHaveBeenCalledWith(expectedAppSettings);
      });

    });

    it('should not call buildApplicationSettingsByRegion on loadApplicationSettingsSuccess action if HVAC industry is already selected', () => {
      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      jest.spyOn(applicationSettingsFacade, 'buildApplicationSettingsByRegion');

      const appSettings = {
        selectedIndustries: [DiscriminatorIndustry.Mechanical, DiscriminatorIndustry.HVAC]
      } as ApplicationSettings;

      actions$ = hot('a', {
        a: ApplicationSettingsActionTypes.loadApplicationSettingsSuccess({ applicationSettings: appSettings }),
      });

      subject.ensureHVACIndustryIsSelected$.subscribe();

      expect(subject.ensureHVACIndustryIsSelected$).toSatisfyOnFlush(() => {
        expect(applicationSettingsFacade.buildApplicationSettingsByRegion).not.toHaveBeenCalled();
      });
    });
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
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
