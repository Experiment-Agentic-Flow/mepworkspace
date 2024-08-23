import { SEARCH_FEATURE_KEY, SearchState } from './search.reducer';
import { getSearchState } from './search.selectors';

describe('Search Selectors', () => {
  describe('getSearchState', () => {
    it('should select the feature state', () => {
      const mockSearchState: SearchState = {};
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);

      expect(result).toBe(mockSearchState);
    });
  });
});
