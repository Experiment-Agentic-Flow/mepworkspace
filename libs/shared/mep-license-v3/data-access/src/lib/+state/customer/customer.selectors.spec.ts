import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import { customerQuery } from './customer.selectors';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCustomerId = it => it['id'];

  let storeState;
  let storeStateNotLoaded;

  beforeEach(() => {
    const createCustomer = (id: string, name = '', licenseType: LicenseType): Customer => ({
      id: id,
      name: name || `name-${id}`,
      licenseType: licenseType,
      ebsAccountNumber: ''
    });

    storeState = {
      customer: {
        list: [
          createCustomer('123', 'foo', LicenseType.EmsNamed),
          createCustomer('456', 'bar', LicenseType.EmsNamed),
          createCustomer('879', 'foobar', LicenseType.EmsPooled)],
        selectedId: '456',
        error: ERROR_MSG,
        loaded: true,
        showCustomerSelection: false
      }
    };

    storeStateNotLoaded = {
      customer: {
        list: [
          createCustomer('123', 'foo', LicenseType.EmsNamed),
          createCustomer('456', 'bar', LicenseType.EmsNamed),
          createCustomer('879', 'foobar', LicenseType.EmsPooled)],
        selectedId: false,
        error: ERROR_MSG,
        loaded: false
      }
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

  it("getLoaded() should return the current 'loaded' status", () => {
    const result = customerQuery.getLoaded(storeState);

    expect(result).toBe(true);
  });

  it("getError() should return the current 'error' storeState", () => {
    const result = customerQuery.getError(storeState);

    expect(result).toBe(ERROR_MSG);
  });
});

