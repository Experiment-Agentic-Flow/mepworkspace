import { SummaryLoaded } from './summary.actions';
import { SummaryState, Entity, initialState, summaryReducer } from './summary.reducer';

describe('Summary Reducer', () => {
  const getSummaryId = it => it['id'];
  let createSummary;

  beforeEach(() => {
    createSummary = (id: string, name = ''): Entity => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Summary actions ', () => {
    it('should return set the list of known Summary', () => {
      const summarys = [createSummary('PRODUCT-AAA'), createSummary('PRODUCT-zzz')];
      const action = new SummaryLoaded(summarys);
      const result: SummaryState = summaryReducer(initialState, action);
      const selId: string = getSummaryId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = summaryReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
