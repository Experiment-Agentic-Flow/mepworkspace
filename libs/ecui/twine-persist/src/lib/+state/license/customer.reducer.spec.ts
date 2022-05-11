import { CustomerLoaded, AddCustomerClaim, CustomerLoadError } from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { Customer, CustomerState } from '@hcworkspace/ecui/meplicense';
import { SessionToken, SetToken } from '@hcworkspace/ecui/twine-persist';

describe('Customer Reducer', () => {
  let createCustomer;

  beforeEach(() => {
    createCustomer = (): Customer => ({
      id: '11',
    name: 'test',
    ebsAccountNumber: '',
    licenseType: 'emsNamed'
    });
  });

  describe('valid Customer actions ', () => {
    it('should return set the obj of known Customer', () => {
      const customer = createCustomer('123', 'Company A');
      const action = new CustomerLoaded(customer);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(true);
      expect(result.list).toBeDefined();
    });

    it('should return obj of AddCustomerClaim', () => {
      const customer = createCustomer('123', 'Customer A');
      const action = new AddCustomerClaim(customer);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(true);
      expect(result.customer).toBe(action.payload);
      expect(result.customerId).toBe(action.payload.id);
    });

    it('should return obj of CustomerLoadError', () => {
      const customer = createCustomer('123', 'Customer A');
      const action = new CustomerLoadError(customer);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result).toBeDefined();
    });

    it('should return obj of SetToken', () => {
      const token : SessionToken = {
        uuid: '',
        expires: '',
        accessToken: '',
        idToken: '',
        name: '',
        email: '',
        roles: null,
        jwt: ''
      }
      const action = new SetToken(token);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result).toBe(initialStateCust);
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
