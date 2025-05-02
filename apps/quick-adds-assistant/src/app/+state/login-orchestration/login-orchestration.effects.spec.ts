import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';

import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
  SessionAcquired,
  TokenParserService,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import {
  CustomerActions,
  CustomerFacade,
  LicenseActions,
  LicenseFacade,
} from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Observable, EMPTY, of } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<unknown>;

  beforeEach(() => {
    const router: Partial<Router> = {
      navigate: () => Promise.resolve(true),
    };

    const customerFacadeStub: Partial<CustomerFacade> = {
      customer$: EMPTY,
    };

    const authenticateFacadeStub: Partial<MepAuthenticateFacade> = {
      logout: () => {},
    };

    const licenseFacadeStub: Partial<LicenseFacade> = {
      license$: EMPTY,
    };

    const aptrinsicServiceStub = {
      aptrinsicIdentify() {},
    };

    const tokenParserService = {
      decodeJwtClaims() {},
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => authenticateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: AptrinsicService, useFactory: () => aptrinsicServiceStub },
        { provide: TokenParserService, useFactory: () => tokenParserService },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to uploads', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const effects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      effects.sameCustomerSelection$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['uploads']);
      });
    });
  });

  it('should navigate to the uploads on SessionAcquired action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('-a-', { a: MepAuthenticateActionTypes.SessionAcquired });

    effects.loadSettings$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['uploads']);
    });
  });

  it('should dispatch CheckoutLicense on CustomerActions.CustomerSelected action', () => {
    const customer: Customer = {
      accountId: '1234',
      accountName: 'foo',
      expiration: '',
      sku: '',
      uuid: '',
      productName: '',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = of(customer);

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.CustomerSelected({ customer }) });

    expect(subject.loadLicense$).toBeObservable(
      hot('a', { a: LicenseActions.loadLicense({ customerId: customer.accountId, licenseType: customer.licenseType }) })
    );
  });

  it('should dispatch CustomerSelected on newCustomerSelection action', () => {
    const customer: Customer = {
      accountId: '123',
      accountName: 'foo',
      expiration: '',
      sku: '',
      uuid: '',
      productName: '',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(effects.customerSelection$).toBeObservable(
      hot('a', {
        a: CustomerActions.CustomerSelected({ customer }),
      })
    );
  });

  describe('loadSettings$', () => {
    it('should dispatch navigateToHome when SessionAcquired action is triggered', () => {
      actions$ = hot('a', { a: new SessionAcquired() });
      const router = TestBed.inject(Router);
      const effects = TestBed.inject(LoginOrchestrationEffects);
      const routerSpy = jest.spyOn(router, 'navigate');

      effects.loadSettings$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['uploads']);
      });
    });
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(effects.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should redirect to request license page on NoCustomerAvailable action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerActions.NoCustomerAvailable() });

    effects.invalidLicense$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['request-license']);
    });
  });

  describe('clearApplicationSettings$', () => {
    it('should dispatch clearApplicationSettings action when loadTSOLicenseSuccess is triggered', () => {
      actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

      const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

      expect(subject.clearApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() })
      );
    });
  });
});
