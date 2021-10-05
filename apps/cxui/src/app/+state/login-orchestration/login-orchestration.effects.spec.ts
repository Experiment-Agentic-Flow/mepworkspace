import { LoginOrchestrationEffects } from './login-orchestration.effects';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import * as LicenseActionTypes from '@hcworkspace/shared/mep-license-v3/data-access';
import { CustomerSelected, CheckoutLicense, CustomerFacade } from '@hcworkspace/shared/mep-license-v3/data-access';

describe('LoginOrchestrationEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const router: Router = <any>{
      navigate() {},
    };
    const customerFacadeStub = <any>{
      get customer$() {
        return of();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        LoginOrchestrationEffects,
        { provide: Router, useFactory: () => router },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effects = TestBed.inject(LoginOrchestrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('sameCustomerSelection$', () => {
    it('should navigate to welcome page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const subject = TestBed.inject(LoginOrchestrationEffects);

      actions$ = hot('a', { a: LicenseActionTypes.SameCustomerSelection() });

      expect(subject.sameCustomerSelection$).toBeObservable(actions$);
      expect(routerSpy).toHaveBeenCalledWith(['welcome']);
    });
  });

  it('should dispatch CheckoutLicense on CustomerSelected action', () => {
    const customer = <any>{ id: '1234' };
    const customerFacade: CustomerFacade = TestBed.inject(CustomerFacade);
    spyOnProperty(customerFacade, 'customer$').and.returnValue(of(customer));

    const subject: LoginOrchestrationEffects = TestBed.inject(LoginOrchestrationEffects);

    actions$ = hot('a', { a: CustomerSelected(customer) });

    expect(subject.checkoutLicense$).toBeObservable(hot('a', { a: CheckoutLicense({ customerId: customer.id }) }));
  });
});
