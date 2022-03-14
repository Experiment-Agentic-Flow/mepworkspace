import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

import { CustomerEffects } from './customer.effects';
import { LicenseService } from '../../services/license.service';
import * as CustomerActions from './customer.actions';
import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import { cold, hot } from 'jasmine-marbles';

describe('CustomerEffects', () => {
  let actions$: Observable<any>;
  let effects$: CustomerEffects;
  const licenseServiceStub = MockService(LicenseService, {
    getCustomers() {
      return EMPTY;
    },
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CustomerEffects,
        provideMockActions(() => actions$),
        {
          provide: LicenseService,
          useFactory: () => licenseServiceStub,
        },
      ],
    });
  });

  it('should be created', () => {
    effects$ = TestBed.inject(CustomerEffects);
    expect(effects$).toBeTruthy();
  });

  describe('loadCustomers$', () => {
    it('should dispatch an LoadCustomerSuccess action which contains a list of customers as payload when the service returns an observable of customers', () => {
      effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;
      const moqCustomers: Customer[] = [
        {
          id: '1111111111111',
          name: 'customer1',
          ebsAccountNumber: '',
          licenseType: LicenseType.EmsNamed,
          sku: 'sku-product-1'
        },
        {
          id: '222222222222',
          name: 'customer2',
          ebsAccountNumber: '',
          licenseType: LicenseType.EmsPooled,
          sku: 'sku-product-2'
        },
      ];
      const features = <any>[{ coreFeature:'test', licenseType: LicenseType.EmsNamed}, { coreFeature:'test', licenseType: LicenseType.EmsPooled}]
      const action = CustomerActions.LoadCustomer(features)
      const outcome = CustomerActions.LoadCustomerSuccess({ customers: moqCustomers });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: moqCustomers });
      licenseService.getCustomers = () => response;

      const expected = cold('--b', { b: outcome });
      expect(effects$.loadCustomers$).toBeObservable(expected);
    });

    it('should dispatch an LoadCustomerFailure action which contains the actual error when the service returns error', () => {
      effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;

      const error = new Error('Network Error');
      const action = CustomerActions.LoadCustomer;
      const outcome = CustomerActions.LoadCustomerFailure({ error: error });

      actions$ = hot('-a', { a: action });
      const response = cold('-#', {}, error);
      const expected = cold('--b', { b: outcome });
      licenseService.getCustomers = () => response;

      expect(effects$.loadCustomers$).toBeObservable(expected);
    });
  });

  it('should return AutoSelectCustomer on CustomerLoaded when the payload is a list with one customer', () => {
    const customer: Customer = <any>{
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: [customer] }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) }));
  });

  it('should return ShowCustomerSelection on CustomerLoaded when the payload is a list with multiple customers', () => {
    effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', {
      a: CustomerActions.LoadCustomerSuccess({ customers: [<any>{ accountId: '123' }, <any>{ accountId: '321' }] }),
    });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.ShowCustomerSelection() }));
  });

  it('should return CustomerSelected on AutoSelectCustomer', () => {
    const customer: Customer = <Customer>{
      id: '123',
      name: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
      sku: 'sku-product-1'
    };
    effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) });

    expect(effects$.autoSelectCustomer$).toBeObservable(
      hot('a', { a: CustomerActions.CustomerSelected({ customer }) })
    );
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is null', () => {
    effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: null }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is an empty list', () => {
    effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: [] }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
  });
});
