import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import { customerQuery } from './customer.selectors';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCustomerId = (it) => it['accountId'];

  let storeState;
  let storeStateNotLoaded;
  const createCustomer = (id: string, name = '', licenseType: LicenseType, sku: string): Customer => ({
    accountId: id,
    accountName: name || `name-${id}`,
    licenseType: licenseType,
    ebsAccountNumber: '',
    sku: sku,
    expiration: null,
    uuid: '',
  });

  beforeEach(() => {
    storeState = {
      customer: {
        list: [
          createCustomer('123', 'foo', LicenseType.EmsNamed, 'sku-product-1'),
          createCustomer('456', 'bar', LicenseType.EmsNamed, 'sku-product-2'),
          createCustomer('879', 'foobar', LicenseType.EmsPooled, 'sku-product-3'),
        ],
        selectedId: '456',
        error: ERROR_MSG,
        loaded: true,
        showCustomerSelection: false,
      },
    };

    storeStateNotLoaded = {
      customer: {
        list: [
          createCustomer('123', 'foo', LicenseType.EmsNamed, 'sku-product-1'),
          createCustomer('456', 'bar', LicenseType.EmsNamed, 'sku-product-2'),
          createCustomer('879', 'foobar', LicenseType.EmsPooled, 'sku-product-3'),
        ],
        selectedId: false,
        error: ERROR_MSG,
        loaded: false,
      },
    };
  });

  describe('getAllCustomer()', () => {
    it('getAllCustomer() should return the list of Customer when customers are found in the store', () => {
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
      storeState.customer.selectedId = 'not correct';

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
      storeState.customer.customer = createCustomer('123', 'foo', LicenseType.EmsNamed, 'sku-product-1');
      const result = customerQuery.getCustomer(storeState);
      const selId = getCustomerId(result);
      expect(selId).toBe('123');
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

  describe('getSku()', () => {
    it('getSku() should return the sku from the customer state', () => {
      const selectedCustomer = createCustomer('456', 'bar', LicenseType.EmsNamed, 'sku-product-2');
      const storeState = {
        customer: {
          list: [
            createCustomer('123', 'foo', LicenseType.EmsNamed, 'sku-product-1'),
            selectedCustomer,
            createCustomer('456', 'bar', LicenseType.EmsPooled, 'sku-product-2'),
            createCustomer('879', 'foobar', LicenseType.EmsPooled, 'sku-product-3'),
          ],
          selectedId: selectedCustomer.accountId,
          error: ERROR_MSG,
          loaded: true,
          showCustomerSelection: false,
          customer: selectedCustomer
        },
      };

      const result = customerQuery.getSku(storeState);

      expect(result).toEqual('sku-product-2');
    });

    it('should return null if the current customer is not found', () => {
      const storeState = {
        customer: {
          list: [
            createCustomer('123', 'foo', LicenseType.EmsNamed, 'sku-product-1'),
            createCustomer('456', 'bar', LicenseType.EmsPooled, 'sku-product-2'),
            createCustomer('879', 'foobar', LicenseType.EmsPooled, 'sku-product-3'),
          ],
          selectedId: undefined,
          error: ERROR_MSG,
          loaded: true,
          showCustomerSelection: false,
          customer: undefined
        },
      };
      const result = customerQuery.getSku(storeState);
      expect(result).toEqual(null);
    });
  });
});
