import { Customer, UKSettings } from '@hcworkspace/data-models/estimate-models';
import { customerQuery } from './customer.selectors';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCustomerId = it => it['accountId'];

  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    const createCustomer = (accountId: string, accountName = ''): Customer => ({
      accountId,
      accountName: accountName || `name-${accountId}`,
      expiration: '',
      licenseState: 1,
      sku: 'SUB-TRUEST-12M',
      uuid: ''
    });

    storeState = {
      customer: {
        list: [createCustomer('123', 'foo'), createCustomer('456', 'bar'), createCustomer('879', 'foobar')],
        selectedId: '456',
        error: ERROR_MSG,
        loaded: true,
        showCustomerSelection: false
      }
    };

    storeStateNotLoaded = {
      customer: {
        list: [createCustomer('123', 'foo'), createCustomer('456', 'bar'), createCustomer('879', 'foobar')],
        selectedId: false,
        error: ERROR_MSG,
        loaded: false
      }
    };
  });

  describe('Customer Selectors', () => {
    it('getAllCustomer() should return the list of Customer', () => {
      const results = customerQuery.getAllCustomer(storeState);
      const selId = getCustomerId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('456');
    });

    it('getSelectedCustomer() should return the selected Entity', () => {
      const result = customerQuery.getSelectedCustomer(storeState);
      const selId = getCustomerId(result);

      expect(selId).toBe('456');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = customerQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = customerQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it('getSku() should return the sku from the customer state', () => {
      const result = customerQuery.getSku(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe('SUB-TRUEST-12M');
    });

    it('getShowCustomerSelection() should return the showCustomerSelection value from the customer state', () => {
      const result = customerQuery.getShowCustomerSelection(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe(storeState.customer.showCustomerSelection);
    });
  });
});
