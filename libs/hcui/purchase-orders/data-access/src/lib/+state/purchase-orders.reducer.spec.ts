import { PurchaseOrdersEntity } from './purchase-orders.models';
import * as PurchaseOrdersActions from './purchase-orders.actions';
import { State, initialState, reducer } from './purchase-orders.reducer';

describe('PurchaseOrders Reducer', () => {
  const createPurchaseOrdersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as PurchaseOrdersEntity);

  beforeEach(() => {});

  describe('valid PurchaseOrders actions', () => {
    it('loadPurchaseOrdersSuccess should return set the list of known PurchaseOrders', () => {
      const purchaseOrders = [createPurchaseOrdersEntity('PRODUCT-AAA'), createPurchaseOrdersEntity('PRODUCT-zzz')];
      const action = PurchaseOrdersActions.loadPurchaseOrdersSuccess({ purchaseOrders });

      const result: State = reducer(initialState, action);

      expect(result.loaded).toBe(true);
      expect(result.ids.length).toBe(2);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
