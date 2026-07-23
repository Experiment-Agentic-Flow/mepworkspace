import { TestBed } from '@angular/core/testing';

import { CustomerFacade } from './customer.facade';
import { customerQuery } from './customer.selectors';
import * as CustomerActions from './customer.actions';
import * as LicenseActions from './../license/license.actions';
import { CustomerState, CustomerPartialState } from './customer.reducer';
import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { MepLicenseConfig } from '../../config/mep-license.config';

describe('CustomerFacade', () => {
  const initialState: CustomerState = {
    list: [],
    loaded: false,
    selectedId: null,
    showCustomerSelection: false,
    customer: null,
  };

  let store: MockStore<CustomerPartialState>;
  let createCustomer: any;
  let configStub: MepLicenseConfig;

  beforeEach(() => {
    createCustomer = (
      id: string,
      name = '',
      licenseType: LicenseType = LicenseType.EmsNamed,
      sku: string
    ): Customer => ({
      accountId: id,
      accountName: name || `name-${id}`,
      licenseType: licenseType,
      ebsAccountNumber: '',
      productName: `product-${id}`,
      sku: sku,
      expiration: null,
      uuid: '',
    });

    configStub = <any>{
      get coreFeature() {
        return 'FEA-MEP-CORE';
      },
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        CustomerFacade,
        provideMockStore({
          initialState,
        }),
        {
          provide: MepLicenseConfig,
          useFactory: () => configStub,
        },
      ],
    });

    store = TestBed.inject(Store) as MockStore<CustomerPartialState>;
  });

  it('allCustomer$ should return the loaded list when there are customers in the store', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === customerQuery.getAllCustomer) {
        return of([createCustomer('AAA')]);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(CustomerFacade);
    expect(facade.allCustomer$).toBeDefined();

    const emits = [];
    facade.allCustomer$.subscribe((customers) => {
      emits.push(customers);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  it('loadCustomers() should dispatch a LoadCustomers', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = TestBed.inject(CustomerFacade);
    facade.loadCustomers();

    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(CustomerActions.LoadCustomers());
  });

  it('loadCustomersToSelect() should dispatch a LoadCustomersToSelect', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');

    const facade = TestBed.inject(CustomerFacade);
    facade.loadCustomersToSelect();

    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(CustomerActions.LoadCustomersToSelect());
  });

  it('selectCustomer() should dispatch a loadLicense action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const customerId = 'CUSTOMER_ID_1';
    const licenseType = 1;

    const facade = TestBed.inject(CustomerFacade);
    facade.selectCustomer(customerId, licenseType);

    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(LicenseActions.loadLicense({ customerId, licenseType }));
  });

  it('setCustomer() should dispatch a SetCustomer action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const customer = createCustomer('CUSTOMER_ID_1', 'name', LicenseType.EmsNamed, 'classic-sku');

    const facade = TestBed.inject(CustomerFacade);
    facade.setCustomer(customer);

    const action = dispatchSpy.mock.calls[0][0];
    expect(action).toEqual(CustomerActions.SetCustomer({ customer }));
  });
});
