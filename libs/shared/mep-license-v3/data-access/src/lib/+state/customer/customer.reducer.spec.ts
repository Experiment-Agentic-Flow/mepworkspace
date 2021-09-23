import { Customer, LicenseType } from '@hcworkspace/shared/mep-license-v3/model';
import * as CustomerActions from './customer.actions';
import { CustomerState, initialState, reducer } from './customer.reducer';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['id'];
  const createCustomer = (id: string, licenseType: LicenseType, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
      licenseType: licenseType,
    } as Customer);

  beforeEach(() => {});

  describe('valid Customer actions ', () => {

    it('should set the loaded false when LoadCustomer action is triggered', () => {
      const coreFeature = 'TEST-CORE-FEATURE';
      const licenseType = LicenseType.EmsNamed;
      const action = CustomerActions.LoadCustomer({ coreFeature: coreFeature, licenseType: licenseType });
      const result: CustomerState = reducer(initialState, action);

      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
      expect(result.error).toBe(null);
    });


    it('should return set the list of known Customer when there are customers found', () => {
      const customers = [
        createCustomer('123', LicenseType.EmsNamed, 'Company A'),
        createCustomer('xyz', LicenseType.EmsPooled, 'Company B')
      ];
      const action = CustomerActions.LoadCustomerSuccess({ customers });
      const result: CustomerState = reducer(initialState, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });

    it('should return an empty list of Customer if the customers are not found ot undefined', () => {
      const customers = undefined;
      const action = CustomerActions.LoadCustomerSuccess({ customers });
      const result: CustomerState = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(0);
    });
  });

  describe('CustomerLoadError action', () => {
    it('should return loaded false when the LoadCustomerFailure action is triggered', () => {
      const action = CustomerActions.LoadCustomerFailure({ error: '123' });
      const result = reducer(initialState, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });

});
