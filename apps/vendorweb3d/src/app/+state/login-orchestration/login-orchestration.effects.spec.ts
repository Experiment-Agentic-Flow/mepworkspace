import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jasmine-marbles';
import { Observable, of } from 'rxjs';

import {
  GetSession,
  MepAuthenticateActionTypes,
  MepAuthenticateFacade,
} from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as ApplicationSettingsActionTypes from '@hcworkspace/shared/application-settings/data-access';
import * as LoginOrchestrationActions from '@hcworkspace/shared/application/login-orchestration/data-access';
import { CustomerActions, CustomerFacade, LicenseActions } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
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
    it('should navigate to homepage', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const effects = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActions.sameCustomerSelection() });

      effects.sameCustomerSelection$.subscribe(() => {
        expect(routerSpy).toHaveBeenCalledWith(['homepage']);
      });
    });
  });

  it('should navigate to the homepage on SessionAcquired action', () => {
    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('-a-', { a: MepAuthenticateActionTypes.SessionAcquired });

    effects.loadSettings$.subscribe(() => {
      expect(routerSpy).toHaveBeenCalledWith(['homepage']);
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
    const effects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: LicenseActions.newCustomerSelection({ customer }) });

    expect(effects.customerSelection$).toBeObservable(
      hot('a', {
        a: CustomerActions.CustomerSelected({ customer }),
      })
    );
  });

  it('should dispatch GetSession on clearApplicationSettings action', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    actions$ = hot('a', { a: ApplicationSettingsActionTypes.clearApplicationSettings() });

    expect(effects.checkSessionAcquired$).toBeObservable(hot('a', { a: new GetSession() }));
  });

  it('should dispatch sendGainsightInfo on saveApplicationSettingsSuccess action', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);

    const payload = {
      region: 'UK',
    };
    actions$ = hot('a', {
      a: ApplicationSettingsActionTypes.saveApplicationSettingsSuccess({
        applicationSettings: payload,
      } as any),
    });

    expect(effects.dispatchGainSight$).toBeObservable(
      hot('a', {
        a: LoginOrchestrationActions.sendGainsightInfo(),
      })
    );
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
});
