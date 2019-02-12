import { Entity, SummaryState } from './summary.reducer';
import { summaryQuery } from './summary.selectors';

describe('Summary Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSummaryId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createSummary = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      summary: {
        list: [createSummary('PRODUCT-AAA'), createSummary('PRODUCT-BBB'), createSummary('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Summary Selectors', () => {
    it('getAllSummary() should return the list of Summary', () => {
      const results = summaryQuery.getAllSummary(storeState);
      const selId = getSummaryId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedSummary() should return the selected Entity', () => {
      const result = summaryQuery.getSelectedSummary(storeState);
      const selId = getSummaryId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = summaryQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = summaryQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
