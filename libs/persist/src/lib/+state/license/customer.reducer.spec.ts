import {
  CustomerLoaded,
  LoadCustomer,
  ShowCustomerSelection,
  CustomerSelected,
  RemoveCustomerClaim,
  CustomerLoadError,
  ClearCustomerState
} from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { Customer, CustomerState } from '@hcworkspace/data-models/estimate-models';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['accountId'];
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
  });

  describe('valid Customer actions ', () => {
    it('should return set the list of known Customer', () => {
      const customers = [createCustomer('123', 'Company A'), createCustomer('xyz', 'Company B')];
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialStateCust, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });

    it('should return an empty list of Customer', () => {
      const customers = undefined;
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(0);
    });

    it('should return the selected customer', () => {
      const customer = createCustomer('123', 'Company A');
      const action = new CustomerSelected(customer);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('123');
      expect(result.customer).toBe(customer);
    });
  });

  describe('RemoveCustomerClaim action', () => {
    it('should return loaded false', () => {
      const action = new RemoveCustomerClaim();
      const result = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('CustomerLoadError action', () => {
    it('should return loaded false', () => {
      const action = new CustomerLoadError('123');
      const result = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = customerReducer(initialStateCust, action);

      expect(result).toBe(initialStateCust);
    });
  });

  it('should set showCustomerSelection to false on LoadCustomer action', () => {
    const action = new LoadCustomer();
    const currentState = <any>{
      showCustomerSelection: true
    };

    const result: CustomerState = customerReducer(currentState, action);

    expect(result.showCustomerSelection).toEqual(false);
  });

  it('should set showCustomerSelection to true on ShowCustomerSelection action', () => {
    const action = new ShowCustomerSelection();
    const currentState = <any>{
      showCustomerSelection: false
    };

    const result: CustomerState = customerReducer(currentState, action);

    expect(result.showCustomerSelection).toEqual(true);
  });

  it('should set state values to initial values on ClearCustomerState action', () => {
    const action = new ClearCustomerState();
    const selectedCustomerId = '1234';
    const currentState = <any>{
      list: [createCustomer(selectedCustomerId, 'Company X'), createCustomer('4321', 'Company Y')],
      loaded: true,
      selectedId: selectedCustomerId,
      showCustomerSelection: true
    };
    const result: CustomerState = customerReducer(currentState, action);

    expect(result).toEqual(initialStateCust);
  });
});
