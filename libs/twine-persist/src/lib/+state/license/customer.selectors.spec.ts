import { customerQuery } from './customer.selectors';
import { Customer } from '@hcworkspace/teklalicense';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  let storeState;

  beforeEach(() => {
    const createCustomer = (): Customer => ({
      profile_id: '11',
      person_id: '12',
      organization_id: '123',
      organization_name: 'test',
      profile_status: 'CanUseTeklaServices',
      profile_trimbleId: '123-ab4234-21'
    });

    storeState = {
      customer: {
        customer: createCustomer(),
        customerId: '456',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Customer Selectors', () => {
    it('getCustomer() should return the Customer', () => {
      const result = customerQuery.getCustomer(storeState);

      expect(result).toBeDefined();
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = customerQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = customerQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
