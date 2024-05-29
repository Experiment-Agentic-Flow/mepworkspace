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
  let facade: CustomerFacade;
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
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === customerQuery.getAllCustomer) {
        return of([createCustomer('AAA')]);
      }
      return EMPTY;
    });

    facade = new CustomerFacade(store);
    expect(facade.allCustomer$).toBeDefined();

    const emits = [];
    facade.allCustomer$.subscribe((customers) => {
      emits.push(customers);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  it('loadCustomers() should dispatch a LoadCustomers', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.loadCustomers();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(CustomerActions.LoadCustomers());
  });

  it('loadCustomersToSelect() should dispatch a LoadCustomersToSelect', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.loadCustomersToSelect();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(CustomerActions.LoadCustomersToSelect());
  });

  it('selectCustomer() should dispatch a loadLicense action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const customerId = 'CUSTOMER_ID_1';
    const licenseType = 1;

    facade = new CustomerFacade(store);
    facade.selectCustomer(customerId, licenseType);

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(LicenseActions.loadLicense({ customerId, licenseType }));
  });
});
