import { CustomerLoaded } from './customer.actions';
import {
  CustomerState,
  Customer,
  initialStateCust,
  customerReducer,
  User
} from './customer.reducer';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['id'];
  let createCustomer;
  let createUser;

  beforeEach(() => {
    createUser = (uuid: '', firstname: string, lastname: string, email: string): User => ({
      uuid: uuid,
      firstName: firstname,
      lastName: lastname,
      email: email,
      isAdmin: false
    });

    createCustomer = (id: string, name: string): Customer => ({
      id: id,
      name: name,
      users: [ ],
      //adminUsers: null
    });
  });

  describe('valid Customer actions ', () => {
    it('should return set the list of known Customer', () => {
      const customers = [
        createCustomer('123', 'Company A'),
        createCustomer('xyz', 'Company B')
      ];
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialStateCust, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = customerReducer(initialStateCust, action);

      expect(result).toBe(initialStateCust);
    });
  });
});
