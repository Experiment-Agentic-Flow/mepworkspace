import { SummaryState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';

describe('Summary Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPricedItemById = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createPricedItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      summary: {
        pricedItems: [createPricedItem('item-1'), createPricedItem('item-2'), createPricedItem('item-3')],
        selectedId: 'item-2',
        error: ERROR_MSG,
        pricedItemsLoaded: true
      }
    };
  });

  describe('Summary Selectors', () => {
    it('getPricedItems() should return the list of priced items', () => {
      const results = summaryQuery.getPricedItems(storeState);
      const selId = getPricedItemById(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('item-2');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getPricedItemsLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = summaryQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
