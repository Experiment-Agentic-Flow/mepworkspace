import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable } from 'rxjs';

import { Customer, LicenseType } from '@hcworkspace/shared/mep-license/model';
import { cold, hot } from 'jasmine-marbles';
import { LicenseService } from '../../services/license.service';
import * as CustomerActions from './customer.actions';
import { CustomerEffects } from './customer.effects';

describe('CustomerEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    actions$ = undefined;

    const licenseServiceStub = MockService(LicenseService, {
      getCustomers() {
        return EMPTY;
      },
    });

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
    const effects$ = TestBed.inject(CustomerEffects);
    expect(effects$).toBeTruthy();
  });

  describe('loadCustomers$', () => {
    it('should dispatch an LoadCustomerSuccess action which contains a list of customers as payload when the service returns an observable of customers', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;
      const moqCustomers: Customer[] = [
        {
          accountId: '1111111111111',
          accountName: 'customer1',
          ebsAccountNumber: '',
          licenseType: LicenseType.EmsNamed,
          featureOrSku: 'sku-product-1',
          expiration: null,
          uuid: '',
        },
        {
          accountId: '222222222222',
          accountName: 'customer2',
          ebsAccountNumber: '',
          licenseType: LicenseType.EmsPooled,
          featureOrSku: 'sku-product-2',
          expiration: null,
          uuid: '',
        },
      ];
      const action = CustomerActions.LoadCustomer();
      const outcome = CustomerActions.LoadCustomerSuccess({ customers: moqCustomers });

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: moqCustomers });
      licenseService.getCustomers = () => response;

      const expected = cold('--b', { b: outcome });
      expect(effects$.loadCustomers$).toBeObservable(expected);
    });

    it('should dispatch LoadCustomerSuccess only once even if requested multiple times', () => {
      const licenseService = TestBed.inject(LicenseService) as LicenseService;
      licenseService.getCustomers = () => cold('-----a', { a: [] });

      actions$ = hot('-ab', { a: CustomerActions.LoadCustomer(), b: CustomerActions.LoadCustomer() });

      const effects$ = TestBed.inject(CustomerEffects);
      expect(effects$.loadCustomers$).toBeObservable(
        hot('-------a', { a: CustomerActions.LoadCustomerSuccess({ customers: [] }) })
      );
    });

    it('should dispatch an LoadCustomerFailure action which contains the actual error when the service returns error', () => {
      const effects$ = TestBed.inject(CustomerEffects);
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
    const effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: [customer] }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) }));
  });

  it('should return ShowCustomerSelection on CustomerLoaded when the payload is a list with multiple customers', () => {
    const effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', {
      a: CustomerActions.LoadCustomerSuccess({ customers: [<any>{ accountId: '123' }, <any>{ accountId: '321' }] }),
    });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.ShowCustomerSelection() }));
  });

  it('should return CustomerSelected on AutoSelectCustomer', () => {
    const customer: Customer = <Customer>{
      accountId: '123',
      accountName: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
      featureOrSku: 'sku-product-1',
      expiration: null,
      uuid: '',
    };
    const effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) });

    expect(effects$.autoSelectCustomer$).toBeObservable(
      hot('a', { a: CustomerActions.CustomerSelected({ customer }) })
    );
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is null', () => {
    const effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: null }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
  });

  it('should return NoCustomerAvailable on CustomerLoaded when the payload is an empty list', () => {
    const effects$ = TestBed.inject(CustomerEffects);
    actions$ = hot('a', { a: CustomerActions.LoadCustomerSuccess({ customers: [] }) });

    expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
  });
});
