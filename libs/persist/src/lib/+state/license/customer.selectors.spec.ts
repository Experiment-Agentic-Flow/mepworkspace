import { Customer , UKSettings} from '@hcworkspace/data-models/estimate-models';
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
        list: [
          createCustomer('123', 'foo'),
          createCustomer('456', 'bar'),
          createCustomer('879', 'foobar')
        ],
        selectedId: '456',
        error: ERROR_MSG,
        loaded: true,
        companySettings: {
          region: 'UK',
          tenant: '123',
          regionSettings: <UKSettings>{
            luckinsIdentifier: "1222312313",
            contractManagementEnabled: true
          }
        },
        isCompanySettingsPending: false
      }
    };

    storeStateNotLoaded = {
      customer: {
        list: [
          createCustomer('123', 'foo'),
          createCustomer('456', 'bar'),
          createCustomer('879', 'foobar')
        ],
        selectedId: false,
        error: ERROR_MSG,
        loaded: false,
        companySettings: null,
        isCompanySettingsPending: false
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

    it('getCompanySettings() should return the company settings of customer selected', () => {
      const result = customerQuery.getCompanySettings(storeState);

      expect(result).not.toBeNull();
      expect(result.region).toBe('UK');
      expect(result.tenant).toBe('123');
      expect(result.regionSettings).toEqual(<UKSettings>{ luckinsIdentifier: "1222312313", contractManagementEnabled: true });
    });

    it('getCompanySettings() should return null company settings when customer is not loaded', () => {
      const result = customerQuery.getCompanySettings(storeStateNotLoaded);

      expect(result).toBe(null);
    });

    it('getCompanySettingsPending() should return the "isCompanySettingsPending" status', () => {
      const result = customerQuery.getCompanySettingsPending(storeState);

      expect(result).toBeFalsy();
    });

    it('getRegion() should return the region from the company setting state', () => {
      const result = customerQuery.getRegion(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe('UK');
    });

    it('getSku() should return the sku from the customer state', () => {
      const result = customerQuery.getSku(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe('SUB-TRUEST-12M');
    });
  });
});
