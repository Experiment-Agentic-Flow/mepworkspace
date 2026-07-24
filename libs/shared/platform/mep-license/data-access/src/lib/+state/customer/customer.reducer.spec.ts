import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
import * as CustomerActions from './customer.actions';
import { customerReducer, CustomerState, initialCustomerState } from './customer.reducer';

describe('Customer Reducer', () => {
  const getCustomerId = (it) => it['accountId'];
  const createCustomer = (id: string, licenseType: LicenseType, name = '') =>
    ({
      accountId: id,
      accountName: name || `name-${id}`,
      licenseType: licenseType,
    }) as Customer;

  describe('LoadCustomers', () => {
    it('should set the loaded false', () => {
      const action = CustomerActions.LoadCustomers();
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
      expect(result.error).toBe(null);
    });
  });

  describe('LoadCustomersToSelect', () => {
    it('should set the loaded false', () => {
      const action = CustomerActions.LoadCustomersToSelect();
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(false);
      expect(result.list.length).toBe(0);
      expect(result.error).toBe(null);
    });

    it('should set showCustomerSelection to false', () => {
      const action = CustomerActions.LoadCustomersToSelect();
      const currentState = <any>{
        showCustomerSelection: true,
      };

      const result: CustomerState = customerReducer(currentState, action);

      expect(result.showCustomerSelection).toEqual(false);
    });
  });

  describe('LoadCustomersSuccess', () => {
    it('should return set the list of known Customer when there are customers found', () => {
      const customers = [
        createCustomer('123', LicenseType.EmsNamed, 'Company A'),
        createCustomer('xyz', LicenseType.EmsPooled, 'Company B'),
      ];
      const action = CustomerActions.LoadCustomersSuccess({ customers });
      const result: CustomerState = customerReducer(initialCustomerState, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });

    it('should return an empty list of Customer if the customers are not defined', () => {
      const customers = undefined;
      const action = CustomerActions.LoadCustomersSuccess({ customers });
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(0);
    });
  });

  describe('LoadCustomersToSelectSuccess', () => {
    it('should return set the list of known Customer when there are customers found', () => {
      const customers = [
        createCustomer('123', LicenseType.EmsNamed, 'Company A'),
        createCustomer('xyz', LicenseType.EmsPooled, 'Company B'),
      ];
      const action = CustomerActions.LoadCustomersToSelectSuccess({ customers });
      const result: CustomerState = customerReducer(initialCustomerState, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });

    it('should return an empty list of Customer if the customers are not found ot undefined', () => {
      const customers = undefined;
      const action = CustomerActions.LoadCustomersToSelectSuccess({ customers });
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(0);
    });
  });

  describe('LoadCustomersFailure action', () => {
    it('should return loaded false', () => {
      const action = CustomerActions.LoadCustomersFailure({ error: '123' });
      const result = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('LoadCustomersToSelectFailure action', () => {
    it('should return loaded false', () => {
      const action = CustomerActions.LoadCustomersToSelectFailure({ error: '123' });
      const result = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = customerReducer(initialCustomerState, action);

      expect(result).toBe(initialCustomerState);
    });
  });

  describe('CustomerSelected', () => {
    it('should return the selected customer', () => {
      const customer = createCustomer('123', LicenseType.EmsNamed, 'Company A');
      const action = CustomerActions.CustomerSelected({ customer });
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(true);
      expect(result.selectedId).toBe('123');
      expect(result.customer).toBe(customer);
    });
  });

  describe('ClearCustomerState', () => {
    it('should reset to initial state', () => {
      const state: CustomerState = {
        customer: createCustomer('123', LicenseType.EmsNamed, 'Company A'),
        list: [
          createCustomer('123', LicenseType.EmsNamed, 'Company A'),
          createCustomer('xyz', LicenseType.EmsPooled, 'Company B'),
        ],
        loaded: true,
        showCustomerSelection: true,
        error: new Error('test'),
        selectedId: '123',
      };

      const result = customerReducer(state, CustomerActions.ClearCustomerState());

      expect(result).toEqual(initialCustomerState);
      expect(result).not.toBe(initialCustomerState);
    });
  });

  describe('ShowCustomerSelection', () => {
    it('should set showCustomerSelection to true', () => {
      const action = CustomerActions.ShowCustomerSelection();
      const currentState = <any>{
        showCustomerSelection: false,
      };

      const result: CustomerState = customerReducer(currentState, action);

      expect(result.showCustomerSelection).toEqual(true);
    });
  });

  describe('SetCustomer', () => {
    it('should set selected customer and mark state loaded', () => {
      const customer = createCustomer('123', LicenseType.EmsNamed, 'Company A');
      const action = CustomerActions.SetCustomer({ customer });
      const result: CustomerState = customerReducer(initialCustomerState, action);

      expect(result.loaded).toBe(true);
      expect(result.customer).toEqual(customer);
      expect(result.selectedId).toBe('123');
    });
  });
});
