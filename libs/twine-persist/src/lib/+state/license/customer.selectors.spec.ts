import { UKSettings} from '@hcworkspace/data-models/estimate-models';
import { customerQuery } from './customer.selectors';
import { Customer } from '@hcworkspace/teklalicense';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCustomerId = it => it['accountId'];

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
        list: createCustomer(),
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
  });

  describe('Customer Selectors', () => {
    it('getAllCustomer() should return the list of Customer', () => {
      const results = customerQuery.getAllCustomer(storeState);

      expect(results).toBeDefined();
    });

    // it('getSelectedCustomer() should return the selected Entity', () => {
    //   const result = customerQuery.getSelectedCustomer(storeState);

    //   expect(result).toBeDefined();
    // });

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
