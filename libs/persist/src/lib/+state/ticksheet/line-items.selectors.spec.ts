import { LineItems, LineItemsState } from './line-items.reducer';
import { lineItemsQuery } from './line-items.selectors';

describe('LineItems Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getLineItemsId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createLineItems = (id: string, name = ''): LineItems => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      lineItems: {
        list: [
          createLineItems('PRODUCT-AAA'),
          createLineItems('PRODUCT-BBB'),
          createLineItems('PRODUCT-CCC')
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('LineItems Selectors', () => {
    it('getAllLineItems() should return the list of LineItems', () => {
      const results = lineItemsQuery.getAllLineItems(storeState);
      const selId = getLineItemsId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedLineItems() should return the selected Entity', () => {
      const result = lineItemsQuery.getSelectedLineItems(storeState);
      const selId = getLineItemsId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = lineItemsQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = lineItemsQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
