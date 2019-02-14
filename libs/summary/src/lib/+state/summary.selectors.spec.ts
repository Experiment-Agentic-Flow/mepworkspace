import { SummaryState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';

describe('Summary Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getPipingItemById = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createPipingItem = (id: string, name = '') => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      summary: {
        pipingItems: [createPipingItem('item-1'), createPipingItem('item-2'), createPipingItem('item-3')],
        selectedId: 'item-2',
        error: ERROR_MSG,
        pipingItemsLoaded: true
      }
    };
  });

  describe('Summary Selectors', () => {
    it('getPipingItems() should return the list of piping items', () => {
      const results = summaryQuery.getPipingItems(storeState);
      const selId = getPipingItemById(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('item-2');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getPipingItemsLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = summaryQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
