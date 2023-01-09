import { SearchResult, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { AutocountPartialState, AUTOCOUNT_FEATURE_KEY, initialState } from './autocount.reducer';
import {
  getActiveDrawingSearches,
  getActiveDrawingUrl,
  getSelectedMatches,
  getSelectedSearchId,
  isCountedUpdated,
  isTranslationLoaded,
} from './autocount.selectors';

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

  describe('getActiveDrawingUrl', () => {
    it('should return activeDrawingUrl', () => {
      const drawingUrl = 'drawingUrl';

      state[AUTOCOUNT_FEATURE_KEY].activeDrawingUrl = drawingUrl;

      const result = getActiveDrawingUrl(state);

      expect(result).toEqual(drawingUrl);
    });
  });

  describe('getSelectedSearchId', () => {
    it('should return selectedSearchId', () => {
      const searchId = 'searchId';

      state[AUTOCOUNT_FEATURE_KEY].selectedSearchId = searchId;

      const result = getSelectedSearchId(state);

      expect(result).toEqual(searchId);
    });
  });

  describe('isTranslationLoaded', () => {
    it('should return isTranslationLoaded', () => {
      state[AUTOCOUNT_FEATURE_KEY].isTranslationLoaded = true;

      const result = isTranslationLoaded(state);

      expect(result).toEqual(true);
    });
  });

  describe('isCountedUpdated', () => {
    it('should return isCountedUpdated', () => {
      state[AUTOCOUNT_FEATURE_KEY].isCountedUpdated = true;

      const result = isCountedUpdated(state);

      expect(result).toEqual(true);
    });
  });

  describe('getSelectedMatches', () => {
    it('should return getSelectedMatches', () => {
      const selectedMatches = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
        {
          searchId: 'search-Id2',
          className: 'match2',
          selected: false,
        },
      ] as MatchSelection[];

      state[AUTOCOUNT_FEATURE_KEY].selectedMatches = selectedMatches;

      const result = getSelectedMatches(state);

      expect(result).toEqual(result);
    });
  });
});
