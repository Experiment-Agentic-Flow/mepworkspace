import { SummariesState } from './summaries.reducer';
import { summariesQuery } from './summaries.selectors';
import { Summary } from './models/summary';

describe('Summaries Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSummariesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createSummaries = (id: string, name = ''): Summary => ({
      id,
      name: name || `name-${id}`
    });
    storeState = {
      summaries: {
        list: [createSummaries('PRODUCT-AAA'), createSummaries('PRODUCT-BBB'), createSummaries('PRODUCT-CCC')],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true
      }
    };
  });

  describe('Summaries Selectors', () => {
    it('getAllSummaries() should return the list of Summaries', () => {
      const results = summariesQuery.getAllSummaries(storeState);
      const selId = getSummariesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedSummaries() should return the selected Entity', () => {
      const result = summariesQuery.getSelectedSummaries(storeState);
      const selId = getSummariesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = summariesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = summariesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });
  });
});
