import { TestBed } from '@angular/core/testing';
import { of, EMPTY } from 'rxjs';

import { CustomerFacade } from './customer.facade';

import { LoadCustomer } from './customer.actions';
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
    customer: null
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
});
