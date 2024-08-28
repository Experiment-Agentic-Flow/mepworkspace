import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { EMPTY, Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

import { CustomerEffects } from './customer.effects';
import { LicenseService } from '../../services/license.service';
import * as CustomerActions from './customer.actions';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { cold, hot } from 'jasmine-marbles';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('CustomerEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    actions$ = undefined;

    const licenseServiceStub = MockService(LicenseService, {
      getCustomers() {
        return EMPTY;
      },
    });

    const featureFlagsApiStub: FeatureFlagsApi = <any>{
      isEmsV4$: of(false),
    };

    TestBed.configureTestingModule({
      providers: [
        CustomerEffects,
        provideMockActions(() => actions$),
        {
          provide: LicenseService,
          useFactory: () => licenseServiceStub,
        },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
      ],
    });
  });

  describe('loadCustomersToSelect$', () => {
    [true, false].forEach((isEmsv4) => {
      it('should dispatch an LoadCustomersSuccess action which contains a list of customers as payload when the service returns an observable of customers', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isEmsV4$ = of(isEmsv4);
        const effects$ = TestBed.inject(CustomerEffects);
        const licenseService = TestBed.inject(LicenseService) as LicenseService;
        const moqCustomers: Customer[] = [
          {
            accountId: '1111111111111',
            accountName: 'customer1',
            ebsAccountNumber: '',
            licenseType: LicenseType.EmsNamed,
            sku: 'sku-product-1',
            productName: 'product-name-1',
            expiration: null,
            uuid: '',
          },
          {
            accountId: '222222222222',
            accountName: 'customer2',
            ebsAccountNumber: '',
            licenseType: LicenseType.EmsPooled,
            sku: 'sku-product-2',
            productName: 'product-name-2',
            expiration: null,
            uuid: '',
          },
        ];
        const action = CustomerActions.LoadCustomers();
        const outcome = CustomerActions.LoadCustomersSuccess({ customers: moqCustomers });

        actions$ = hot('-a', { a: action });
        const response = cold('-a|', { a: moqCustomers });
        licenseService.getCustomers = jest.fn().mockReturnValue(response);

        const expected = cold('--b', { b: outcome });
        expect(effects$.loadCustomers$).toBeObservable(expected);
        expect(licenseService.getCustomers).toHaveBeenCalledTimes(1);
        expect(licenseService.getCustomers).toHaveBeenCalledWith(isEmsv4);
      });
    });

    it('should dispatch LoadCustomersSuccess and NoCustomerAvailable when the service returns no customers', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;
      const moqCustomers: Customer[] = [];
      const action = CustomerActions.LoadCustomers();

      actions$ = hot('-a', { a: action });
      const response = cold('-a|', { a: moqCustomers });
      licenseService.getCustomers = () => response;

      const expected = cold('--(ab)', {
        a: CustomerActions.LoadCustomersSuccess({ customers: [] }),
        b: CustomerActions.NoCustomerAvailable(),
      });
      expect(effects$.loadCustomers$).toBeObservable(expected);
    });

    it('should dispatch an LoadCustomersToSelectFailure action which contains the actual error when the service returns error', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;

      const error = new Error('Network Error');
      const action = CustomerActions.LoadCustomers;
      const outcome = CustomerActions.LoadCustomersFailure({ error: error });

      actions$ = hot('-a', { a: action });
      const response = cold('-#', {}, error);
      const expected = cold('--b', { b: outcome });
      licenseService.getCustomers = () => response;

      expect(effects$.loadCustomers$).toBeObservable(expected);
    });
  });

  describe('loadCustomersToSelect$', () => {
    [true, false].forEach((isEmsv4) => {
      it('should dispatch an LoadCustomersToSelectSuccess action which contains a list of customers as payload when the service returns an observable of customers', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        featureFlagsApi.isEmsV4$ = of(isEmsv4);
        const effects$ = TestBed.inject(CustomerEffects);
        const licenseService = TestBed.inject(LicenseService) as LicenseService;
        const moqCustomers: Customer[] = [
          {
            accountId: '1111111111111',
            accountName: 'customer1',
            ebsAccountNumber: '',
            licenseType: LicenseType.EmsNamed,
            sku: 'sku-product-1',
            productName: 'product-name-1',
            expiration: null,
            uuid: '',
          },
          {
            accountId: '222222222222',
            accountName: 'customer2',
            ebsAccountNumber: '',
            licenseType: LicenseType.EmsPooled,
            sku: 'sku-product-2',
            productName: 'product-name-2',
            expiration: null,
            uuid: '',
          },
        ];
        const action = CustomerActions.LoadCustomersToSelect();
        const outcome = CustomerActions.LoadCustomersToSelectSuccess({ customers: moqCustomers });

        actions$ = hot('-a', { a: action });
        const response = cold('-a|', { a: moqCustomers });
        licenseService.getCustomers = jest.fn().mockReturnValue(response);

        const expected = cold('--b', { b: outcome });
        expect(effects$.loadCustomersToSelect$).toBeObservable(expected);
        expect(licenseService.getCustomers).toHaveBeenCalledTimes(1);
        expect(licenseService.getCustomers).toHaveBeenCalledWith(isEmsv4);
      });
    });

    it('should dispatch LoadCustomersToSelectSuccess only once even if requested multiple times', () => {
      const licenseService = TestBed.inject(LicenseService) as LicenseService;
      licenseService.getCustomers = () => cold('-----a', { a: [] });

      actions$ = hot('-ab', { a: CustomerActions.LoadCustomersToSelect(), b: CustomerActions.LoadCustomersToSelect() });

      const effects$ = TestBed.inject(CustomerEffects);
      expect(effects$.loadCustomersToSelect$).toBeObservable(
        hot('-------a', { a: CustomerActions.LoadCustomersToSelectSuccess({ customers: [] }) })
      );
    });

    it('should dispatch an LoadCustomersToSelectFailure action which contains the actual error when the service returns error', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      const licenseService = TestBed.inject(LicenseService) as LicenseService;

      const error = new Error('Network Error');
      const action = CustomerActions.LoadCustomersToSelect;
      const outcome = CustomerActions.LoadCustomersToSelectFailure({ error: error });

      actions$ = hot('-a', { a: action });
      const response = cold('-#', {}, error);
      const expected = cold('--b', { b: outcome });
      licenseService.getCustomers = () => response;

      expect(effects$.loadCustomersToSelect$).toBeObservable(expected);
    });
  });

  describe('selectCustomer$', () => {
    it('should return AutoSelectCustomer on CustomerLoaded when the payload is a list with one customer', () => {
      const customer: Customer = <any>{
        id: '123',
        name: 'foo',
        ebsAccountNumber: '',
        licenseType: LicenseType.EmsPooled,
      };
      const effects$ = TestBed.inject(CustomerEffects);
      actions$ = hot('a', { a: CustomerActions.LoadCustomersToSelectSuccess({ customers: [customer] }) });

      expect(effects$.selectCustomer$).toBeObservable(
        hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) })
      );
    });

    it('should return ShowCustomerSelection on CustomerLoaded when the payload is a list with multiple customers', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      actions$ = hot('a', {
        a: CustomerActions.LoadCustomersToSelectSuccess({
          customers: [<any>{ accountId: '123' }, <any>{ accountId: '321' }],
        }),
      });

      expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.ShowCustomerSelection() }));
    });

    it('should return NoCustomerAvailable on CustomerLoaded when the payload is null', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      actions$ = hot('a', { a: CustomerActions.LoadCustomersToSelectSuccess({ customers: null }) });

      expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
    });

    it('should return NoCustomerAvailable on CustomerLoaded when the payload is an empty list', () => {
      const effects$ = TestBed.inject(CustomerEffects);
      actions$ = hot('a', { a: CustomerActions.LoadCustomersToSelectSuccess({ customers: [] }) });

      expect(effects$.selectCustomer$).toBeObservable(hot('a', { a: CustomerActions.NoCustomerAvailable() }));
    });
  });

  describe('autoSelectCustomer$', () => {
    it('should return CustomerSelected on AutoSelectCustomer', () => {
      const customer: Customer = <Customer>{
        accountId: '123',
        accountName: 'foo',
        ebsAccountNumber: '',
        licenseType: LicenseType.EmsPooled,
        sku: 'sku-product-1',
        expiration: null,
        uuid: '',
      };
      const effects$ = TestBed.inject(CustomerEffects);
      actions$ = hot('a', { a: CustomerActions.AutoSelectCustomer({ customer }) });

      expect(effects$.autoSelectCustomer$).toBeObservable(
        hot('a', { a: CustomerActions.CustomerSelected({ customer }) })
      );
    });
  });
});
