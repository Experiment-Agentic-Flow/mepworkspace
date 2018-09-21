import { Customer, CustomerState } from './customer.reducer';
import { customerQuery } from './customer.selectors';
import { userInfo } from 'os';

describe('Customer Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getCustomerId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createCustomer = (id: string, name = '', users:[], adminUsers: []): Customer => ({
      id,
      name: name || `name-${id}`, 
      users, 
      adminUsers
    });
    storeState = {
      customer: {
        list: [
          createCustomer('PRODUCT-AAA', 'test', null , null),
          createCustomer('PRODUCT-BBB', 'test', null , null),
          createCustomer('PRODUCT-CCC', 'test', null , null),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Customer Selectors', () => {
    it('getAllCustomer() should return the list of Customer', () => {
      const results = customerQuery.getAllCustomer(storeState);
      const selId = getCustomerId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedCustomer() should return the selected Entity', () => {
      const result = customerQuery.getSelectedCustomer(storeState);
      const selId = getCustomerId(result);

      expect(selId).toBe('PRODUCT-BBB');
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
