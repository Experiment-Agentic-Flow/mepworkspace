import { Customer } from '@hcworkspace/data-models/estimate-models';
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
      sku: `SUB-TRUEST-12M-${accountId}`,
      uuid: ''
    });

    storeState = {
      customer: {
        list: [createCustomer('123', 'foo'), createCustomer('456', 'bar'), createCustomer('879', 'foobar')],
        selectedId: '456',
        error: ERROR_MSG,
        loaded: true,
        showCustomerSelection: false,
        customer:  createCustomer('156646', 'test customer')  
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

  describe('getAllCustomer()', () => {
    it('getAllCustomer() should return the list of Customer', () => {
      
      const results = customerQuery.getAllCustomer(storeState);
      const selId = getCustomerId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('456');
    });

    it('getAllCustomer() should return an empty array if isloaded is false', () => {
      storeState.customer.loaded = false;
      const results = customerQuery.getAllCustomer(storeState);      

      expect(results).toEqual([]);
    });
  });

  describe('getSelectedCustomer()', () => {
    it('should return the selected Entity', () => {
      const result = customerQuery.getSelectedCustomer(storeState);
      const selId = getCustomerId(result);

      expect(selId).toBe('456');
    });

    it('should return undefined if the selected customer id is not in the customer list', () => {
      storeState.customer.selectedId = "not correct"
      
      const result = customerQuery.getSelectedCustomer(storeState);
      expect(result).toEqual(undefined);
    });

  });

  describe('getCustomerCount()', () => {
    it('should return the customer count', () => {
      const result = customerQuery.getCustomerCount(storeState);
      expect(result).toEqual(3);
    });
  });


  describe('customerSelected()', () => {
    it('should return true if the selected id is not null', () => {
      const result = customerQuery.customerSelected(storeState);
      expect(result).toEqual(true);
    });

    it('should return false if the selected id is null', () => {
      storeState.customer.selectedId = null;
      const result = customerQuery.customerSelected(storeState);
      expect(result).toEqual(false);
    });
  });

  describe('getCustomer()', () => {
    it('should return the customer', () => {
      const result = customerQuery.getCustomer(storeState);
      const selId = getCustomerId(result);

      expect(selId).toBe('156646');
     
    });
  });

  describe('getSku()', () => {
    it('getSku() should return the sku from the customer state', () => {
      const result = customerQuery.getSku(storeState);

      expect(result).toEqual('SUB-TRUEST-12M-456');
    });

    it('should return null if the current customer is not found', () => {
      storeState.customer.selectedId = "incorrect";
      
      const result = customerQuery.getSku(storeState);
      expect(result).toEqual(null);
    });

  });


  it("getLoaded() should return the current 'loaded' status", () => {
    const result = customerQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = customerQuery.getError(storeState);

    expect(result).toBe(ERROR_MSG);
  });

  it('getShowCustomerSelection() should return the showCustomerSelection value from the customer state', () => {
    const result = customerQuery.getShowCustomerSelection(storeState);

    expect(result).not.toBeNull();
    expect(result).toBe(storeState.customer.showCustomerSelection);
  });
});

