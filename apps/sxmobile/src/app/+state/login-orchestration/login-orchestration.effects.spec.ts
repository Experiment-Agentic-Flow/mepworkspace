/* istanbul ignore file */

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of } from 'rxjs';

import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { LicenseApiService } from '../../module-services/license-api.service';
import { MockService } from 'ng-mocks';
import { HttpResponse } from '@angular/common/http';
import { SyncTSOAccountPayload } from '../orchestration.model';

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

    const licenseServiceStub = MockService(LicenseApiService, {
      getAccountInTSO(jwt: string): Observable<HttpResponse<any>> {
        return EMPTY;
      },
      syncAccountInTSO(payload: SyncTSOAccountPayload, jwt: string): Observable<HttpResponse<any>> {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseApiService, useFactory: () => licenseServiceStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  // describe('sameCustomerSelection$', () => {
  //   it('should navigate to projects page', () => {
  //     const router = TestBed.inject(Router);
  //     const routerSpy = jest.spyOn(router, 'navigate');
  //     const subject = TestBed.inject(LoginOrchestrationEffects);
  //
  //     actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });
  //
  //     expect(subject.sameCustomerSelection$).toBeObservable(actions$ as TestObservable);
  //     expect(routerSpy).toHaveBeenCalledWith(['projects']);
  //   });
  // });
  //
  // it('should dispatch CheckoutLicense on CustomerActions.CustomerSelected action', () => {
  //   const customer = { accountId: '1234' } as any;
  //   const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
  //   jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));
  //
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: CustomerActions.CustomerSelected(customer) });
  //
  //   expect(subject.loadLicense$).toBeObservable(
  //     hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
  //   );
  // });
  //
  // it('should dispatch CustomerSelected on newCustomerSelection action', () => {
  //   const customer: Customer = {
  //     id: '123',
  //     name: 'foo',
  //     ebsAccountNumber: '',
  //     licenseType: LicenseType.EmsPooled,
  //   } as any;
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });
  //
  //   expect(subject.customerSelection$).toBeObservable(hot('a', { a: CustomerActions.CustomerSelected({ customer }) }));
  // });
  //
  // it('should dispatch clearApplicationSettings on TermsActions.userHasAcceptedTerms action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: TermsActions.userHasAcceptedTerms() });
  //
  //   expect(subject.clearApplicationSettings$).toBeObservable(
  //     hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
  //   );
  // });
  //
  // it('should dispatch clearApplicationSettings on TermsActions.acceptedTermsSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: TermsActions.acceptedTermsSuccess() });
  //
  //   expect(subject.clearApplicationSettings$).toBeObservable(
  //     hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
  //   );
  // });
  //
  // it('should dispatch GetSession on clearApplicationSettings action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });
  //
  //   expect(subject.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  // });
  //
  // it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //   actions$ = hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ flags: {} as any }) });
  //   expect(subject.loadSettings$).toBeObservable(
  //     hot('a', {
  //       a: ApplicationSettingsActionTypes.loadApplicationSettings(),
  //     })
  //   );
  // });
  //
  // // it('should redirect to region page on selectRegionForApplicationSettings action', () => {
  // //   const router = TestBed.inject(Router);
  // //   const routerSpy = jest.spyOn(router, 'navigate');
  // //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  // //   const settings: ApplicationSettings = {} as ApplicationSettings;
  // //
  // //   actions$ = hot('a', {
  // //     a: ApplicationSettingsActionTypes.selectRegionForApplicationSettings({ applicationSettings: settings }),
  // //   });
  // //
  // //   expect(subject.selectRegion$).toBeObservable(actions$ as TestObservable);
  // //   expect(routerSpy).toHaveBeenCalledWith(['region']);
  // // });
  //
  // // it('should dispatch updateApplicationSettingsLoading and loadFeatureFlagsByGroup on saveApplicationSettingsSuccess action', () => {
  // //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  // //
  // //   const payload = {
  // //     region: 'UK',
  // //   };
  // //   actions$ = hot('a', {
  // //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  // //   });
  // //
  // //   expect(subject.fetchFlagsByRegion$).toBeObservable(
  // //     hot('(ab)', {
  // //       a: FeatureFlagsActions.loadFeatureFlagsByGroup({
  // //         region: 'UK',
  // //         applicationSpecificFeatureFlags: null,
  // //       }),
  // //       b: OrchestrationActions.navigateToHome(),
  // //     })
  // //   );
  // // });
  //
  // it('should navigate to projects page on navigateToHome action', () => {
  //   const subject = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: OrchestrationActions.navigateToHome() });
  //
  //   expect(subject.navigateToHome$).toBeObservable(<ObservableWithSubscriptions>actions$);
  // });
  //
  // // it('should dispatch loadInitialFeatureFlags on SessionAcquired action', () => {
  // //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  // //
  // //   actions$ = hot('a', { a: new SessionAcquired() });
  // //
  // //   expect(subject.loadFeatureFlags$).toBeObservable(
  // //     hot('a', { a: FeatureFlagsActions.loadInitialFeatureFlags({ applicationSpecificFeatureFlags: null }) })
  // //   );
  // // });
  //
  // it('should dispatch loadApplicationSettings on loadInitialFeatureFlagsSuccess action', () => {
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //   const payload = FeatureFlagsData.initialFeatureData;
  //
  //   actions$ = hot('a', {
  //     a: FeatureFlagsActions.loadInitialFeatureFlagsSuccess({ applicationSpecificFeatureFlags: null } as any),
  //   });
  //
  //   expect(subject.loadSettings$).toBeObservable(
  //     hot('a', { a: ApplicationSettingsActionTypes.loadApplicationSettings() })
  //   );
  // });
  //
  // // it('should dispatch TermsActions.getAcceptanceTermsStatus on LicenseActions.loadLicenseSuccess action with getByTag payload set to true', () => {
  // //   const customer = { id: '1234', sku: 'sku22' } as any;
  // //   const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
  // //   jest.spyOn(customerFacade, 'customer$', 'get').mockReturnValue(of(customer));
  // //
  // //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  // //   const trimbleLicense: TrimbleLicense = {
  // //     id: 'id-license',
  // //     accountName: 'account-name',
  // //     features: [],
  // //     accountId: 'account-id',
  // //     uuid: 'uuid',
  // //     expires: new Date(),
  // //     productSku: '',
  // //   };
  // //   actions$ = hot('a', { a: LicenseActions.loadLicenseSuccess({ license: trimbleLicense }) });
  // //
  // //   expect(subject.getAcceptanceTermsStatus$).toBeObservable(
  // //     hot('a', { a: TermsActions.getAcceptanceTermsStatus('sku22', true) })
  // //   );
  // // });
  // // it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
  // //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  // //
  // //   const payload = {
  // //     region: 'UK',
  // //   };
  // //   actions$ = hot('a', {
  // //     a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({ applicationSettings: payload } as any),
  // //   });
  // //
  // //   expect(subject.dispatchGainSight$).toBeObservable(
  // //     hot('(a)', {
  // //       a: LoginOrchestrationActions.sendGainsightInfo(),
  // //     })
  // //   );
  // // });
  //
  // it('should redirect to invalid license page on NoCustomerAvailable action', () => {
  //   const router = TestBed.inject(Router);
  //   const routerSpy = jest.spyOn(router, 'navigate');
  //   const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);
  //
  //   actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });
  //
  //   expect(subject.invalidEMSLicense$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
  //   expect(routerSpy).toHaveBeenCalledWith(['invalid-license']);
  // });
});
