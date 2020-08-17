import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';

import { CustomerFacade } from './customer.facade';

import {
  LoadCustomer,
  SaveCustomer,
  CustomerSelected,
  SelectCurrentCustomer,
  CustomerSelectedError
} from './customer.actions';
import { CustomerPartialState } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { CustomerState, Customer } from '@hcworkspace/data-models/estimate-models';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';

describe('CustomerFacade', () => {
  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'SUB-TRIMMET-BR-12M',
    uuid: 'uuid'
  };

  const initialState: CustomerState = {
    list: [],
    loaded: false,
    deletedUserIndex: -1,
    selectedId: null,
    customer: null,
    showCustomerSelection: false
  };

  let store: MockStore<CustomerPartialState>;
  let facade: CustomerFacade;
  let createCustomer;

  beforeEach(() => {
    createCustomer = (accountId: string, accountName = ''): Customer => ({
      accountId,
      accountName: accountName || `name-${accountId}`,
      expiration: '',
      licenseState: 1,
      sku: '',
      uuid: ''
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        CustomerFacade,
        provideMockStore({
          initialState
        })
      ]
    });

    store = TestBed.get(Store);
  });

  it('allCustomer$ should return the loaded list', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === customerQuery.getAllCustomer) {
        return of([createCustomer('AAA')]);
      }
      return EMPTY;
    });

    facade = new CustomerFacade(store);

    expect(facade.allCustomer$).toBeDefined;
    expect(facade.allCustomer$).toBeObservable;

    const emits = [];
    facade.allCustomer$.subscribe(customers => {
      emits.push(customers);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  it('loadAll() should dispatch a LoadCustomer action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.loadAll();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadCustomer));
  });

  it('sku$ should return the sku provided by selector from store', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === customerQuery.getSku) {
        return of(customer.sku);
      }
      return EMPTY;
    });

    facade = new CustomerFacade(store);

    const emits = [];
    facade.sku$.subscribe(sku => {
      emits.push(sku);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(customer.sku);
  });

  it('saveCustomer() should dispatch a SaveCustomer action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.saveCustomer(createCustomer, '12');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SaveCustomer));
  });

  it('selectCustomer() should dispatch a CustomerSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.selectCustomer(createCustomer);

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(CustomerSelected));
  });

  it('selectCurrentCustomer() should dispatch a SelectCurrentCustomer action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.selectCurrentCustomer(createCustomer);

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SelectCurrentCustomer));
  });

  it('selectCurrentCustomer() should dispatch a CustomerSelectedError action when customer is null', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new CustomerFacade(store);
    facade.selectCurrentCustomer(null);

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(CustomerSelectedError));
  });

  it('showCustomerSelection$ should return the value for showCustomerSelection provided by selector from store', () => {
    const showCustomerSelection = true;
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === customerQuery.getShowCustomerSelection) {
        return of(showCustomerSelection);
      }
      return EMPTY;
    });

    facade = new CustomerFacade(store);

    const emits = [];
    facade.showCustomerSelection$.subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(showCustomerSelection);
  });
});
