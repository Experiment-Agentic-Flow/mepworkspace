import { SearchResult } from '@hcworkspace/shared/autocount/model';
import { AutocountPartialState, AUTOCOUNT_FEATURE_KEY, initialState } from './autocount.reducer';
import { getActiveDrawingSearches } from './autocount.selectors';

describe('Autocount Selectors', () => {
  let state: AutocountPartialState;

  beforeEach(() => {
    state = {
      autocount: initialState,
    };
  });

  describe('getActiveDrawingSearches', () => {
    it('should return activeDrawingSearches', () => {
      const activeDrawingSearches: SearchResult[] = [
        { name: 'test1' } as SearchResult,
        { name: 'test2' } as SearchResult,
      ];
      state[AUTOCOUNT_FEATURE_KEY].activeDrawingSearches = activeDrawingSearches;

      const result = getActiveDrawingSearches(state);

      expect(result).toEqual(activeDrawingSearches);
    });
  });
});
