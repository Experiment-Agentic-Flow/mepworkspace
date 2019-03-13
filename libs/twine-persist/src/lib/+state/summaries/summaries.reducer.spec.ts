import { SummariesLoaded } from './summaries.actions';
import { SummariesState, initialSummariesState, summariesReducer } from './summaries.reducer';
import { Summary } from './models/summary';

describe('Summaries Reducer', () => {
  const getSummariesId = it => it['id'];
  let createSummaries;

  beforeEach(() => {
    createSummaries = (id: string, name = ''): Summary => ({
      id,
      name: name || `name-${id}`
    });
  });

  describe('valid Summaries actions ', () => {
    it('should return set the list of known Summaries', () => {
      const summariess = [createSummaries('PRODUCT-AAA'), createSummaries('PRODUCT-zzz')];
      const action = new SummariesLoaded(summariess);
      const result: SummariesState = summariesReducer(initialSummariesState, action);
      const selId: string = getSummariesId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('PRODUCT-zzz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = summariesReducer(initialSummariesState, action);

      expect(result).toBe(initialSummariesState);
    });
  });
});
