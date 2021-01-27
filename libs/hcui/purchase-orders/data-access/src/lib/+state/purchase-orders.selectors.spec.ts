import { PurchaseOrdersEntity } from './purchase-orders.models';
import { State, purchaseOrdersAdapter, initialState } from './purchase-orders.reducer';
import * as PurchaseOrdersSelectors from './purchase-orders.selectors';

describe('PurchaseOrders Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPurchaseOrdersId = (it) => it['id'];
  const createPurchaseOrdersEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as PurchaseOrdersEntity);

  let state;

  beforeEach(() => {
    state = {
      purchaseOrders: purchaseOrdersAdapter.setAll(
        [
          createPurchaseOrdersEntity('PRODUCT-AAA'),
          createPurchaseOrdersEntity('PRODUCT-BBB'),
          createPurchaseOrdersEntity('PRODUCT-CCC'),
        ],
        {
          ...initialState,
          selectedId: 'PRODUCT-BBB',
          error: ERROR_MSG,
          loaded: true,
        }
      ),
    };
  });

  describe('PurchaseOrders Selectors', () => {
    it('getAllPurchaseOrders() should return the list of PurchaseOrders', () => {
      const results = PurchaseOrdersSelectors.getAllPurchaseOrders(state);
      const selId = getPurchaseOrdersId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelected() should return the selected Entity', () => {
      const result = PurchaseOrdersSelectors.getSelected(state);
      const selId = getPurchaseOrdersId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getPurchaseOrdersLoaded() should return the current 'loaded' status", () => {
      const result = PurchaseOrdersSelectors.getPurchaseOrdersLoaded(state);

      expect(result).toBe(true);
    });

    it("getPurchaseOrdersError() should return the current 'error' state", () => {
      const result = PurchaseOrdersSelectors.getPurchaseOrdersError(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
