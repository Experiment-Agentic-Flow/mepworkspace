import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';
import {
  GetSession,
  MepAuthenticateFacade,
  SessionAcquired,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade, CustomerActions, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import { LoginOrchestrationEffects } from './login-orchestration.effects';

import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import * as LoginOrchestrationActions from '@hcworkspace/shared/login-orchestration/data-access';
import { RequestLoadUserSettings } from '@hcworkspace/shared/estimating/user-settings/data-access';
import { loadScales } from '@hcworkspace/shared/scales/data-access';
import * as OrchestrationActions from '../orchestration.actions';
import * as TermsActions from '@hcworkspace/shared/platform/terms-of-service/data-access';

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

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to libraries page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(hot('a', { a: LicenseActions.sameCustomerSelection() }));
      expect(routerSpy).toHaveBeenCalledWith(['libraries']);
    });
  });

  // it('should dispatch CheckoutLicense on TermsActions.userHasAcceptedTerms action', () => {
  //   const customer = { id: '1234' } as any;
  //   const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
  //   spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: CustomerActions.CustomerSelected });

  //   expect(subject.loadLicense$).toBeObservable(
  //     hot('a', { a: LicenseActions.loadLicense({ customerId: customer.id, licenseType: customer.licenseType }) })
  //   );
  // });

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

  // it('should dispatch clearApplicationSettings on loadLicenseSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({} as any) });

  //   expect(subject.clearApplicationSettings$).toBeObservable(
  //     hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
  //   );
  // });

  it('should dispatch GetSession on userHasAcceptedTerms action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });
    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch GetSession on acceptedTermsSuccess action', () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });
    expect(subject.getSession$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  // it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //   actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
  //   expect(subject.loadSettings$).toBeObservable(
  //     hot('a', {
  //       a: ApplicationSettingsActionTypes.loadApplicationSettings(),
  //     })
  //   );
  // });

  // it('should redirect to region page on selectRegionForApplicationSettings action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   actions$ = hot('a', { a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings() });

  //  // expect(subject.selectRegion$).toBeObservable(actions$);
  //   expect(routerSpy).toHaveBeenCalledWith(['region']);
  // });

  // it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   const payload = {
  //     region: 'UK',
  //   };
  //   actions$ = hot('a', {
  //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  //   });

  // expect(subject.fetchFlagsByRegion$).toBeObservable(
  //   hot('(ab)', {
  //     a: LicenseActions.loadFeatureFlagsByGroup({ region: 'UK' }),
  //     b: ApplicationSettingsActionTypes.updateApplicationSettingsLoading({ isApplicationSettingsPending: true }),
  //   })
  // );
  //   expect(routerSpy).toHaveBeenCalledWith(['projects']);
  // });

  it(`should dispatch loadInitialFeatureFlags, "${loadScales()}" and "${new RequestLoadUserSettings()}" on SessionAcquired action`, () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: new SessionAcquired() });

    expect(subject.loadFeatureFlags$).toBeObservable(
      hot('(abc)', {
        a: LicenseActions.loadInitialFeatureFlags(),
        b: new RequestLoadUserSettings(),
        c: loadScales(),
      })
    );
  });

  it(`should dispatch sendGainsightInfo and "${OrchestrationActions.doWorkBehindFeatureFlag()}" on loadInitialFeatureFlagsSuccess action`, () => {
    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: LicenseActions.loadInitialFeatureFlagsSuccess({} as any) });

    expect(subject.dispatchGainSight$).toBeObservable(
      hot('(ab)', {
        a: LoginOrchestrationActions.sendGainsightInfo(),
        b: OrchestrationActions.doWorkBehindFeatureFlag(),
      })
    );
  });

  it('should dispatch LicenseActions.loadLicense on CustomerSelected action with getByTag payload set to true', () => {
    const customer = { accountId: '1234', licenseType: LicenseType.EmsNamed } as any;
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: '1234', licenseType: LicenseType.EmsNamed }) })
    );
  });
  // it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

  //   const payload = {
  //     region: 'UK',
  //   };
  //   actions$ = hot('a', {
  //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  //   });

  //   expect(subject.dispatchGainSight$).toBeObservable(
  //     hot('(a)', {
  //       a: LoginOrchestrationActions.sendGainsightInfo(),
  //     })
  //   );
});
// });
