import { CustomerLoaded } from './customer.actions';
import { initialStateCust, customerReducer } from './customer.reducer';
import { Customer, CustomerState } from '@hcworkspace/teklalicense';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['accountId'];
  let createCustomer;

  beforeEach(() => {
    createCustomer = (): Customer => ({
      profile_id: '11',
      person_id: '12',
      organization_id: '123',
      organization_name: 'test',
      profile_status: 'CanUseTeklaServices',
      profile_trimbleId: '123-ab4234-21'
    });
  });

  describe('valid Customer actions ', () => {
    it('should return set the list of known Customer', () => {
      const customers = createCustomer('123', 'Company A');
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialStateCust, action);

      expect(result.loaded).toBe(true);
      expect(result.list).toBeDefined();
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
