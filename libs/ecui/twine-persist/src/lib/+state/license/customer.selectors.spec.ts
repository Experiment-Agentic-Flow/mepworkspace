import { customerQuery } from './customer.selectors';
import { Customer } from '@hcworkspace/ecui/meplicense';

describe('Customer Selectors', () => {
  const ERROR_STATUS = 500;
  let storeState;

  beforeEach(() => {
    const createCustomer = (): Customer => ({
      id: '11',
      name: 'test',
      ebsAccountNumber: '',
      licenseType: 'emsNamed'
    });

    storeState = {
      customer: {
        customer: createCustomer(),
        customerId: '456',
        errorStatus: ERROR_STATUS,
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

      expect(result).toBe(ERROR_STATUS);
    });
  });
});
