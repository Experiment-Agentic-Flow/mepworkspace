import { CustomerLoaded } from './customer.actions';
import {
  CustomerState,
  Customer,
  initialState,
  customerReducer
} from './customer.reducer';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['id'];
  let createCustomer;

  beforeEach(() => {
    createCustomer = (id: string, name = '', users:[], adminUsers: []): Customer => ({
      id,
      name: name || `name-${id}`, 
      users, 
      adminUsers
    });
  });

  describe('valid Customer actions ', () => {
    it('should return set the list of known Customer', () => {
      const customers = [
        createCustomer('PRODUCT-AAA'),
        createCustomer('PRODUCT-zzz')
      ];
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialState, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = customerReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
