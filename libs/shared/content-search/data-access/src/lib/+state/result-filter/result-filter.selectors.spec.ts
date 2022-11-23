import { ContentSearchState } from '../content-search.reducer';
import { initialResultFilterState } from './result-filter.reducer';
import * as ResultFilterQuery from './result-filter.selectors';

describe('result filter selectors', () => {
  let contentSearchState: ContentSearchState;

  beforeEach(() => {
    contentSearchState = {
      resultFilter: {
        ...initialResultFilterState,
      },
    } as ContentSearchState;
  });

  describe('getResultFilterPanelOpen', () => {
    it('should return result filter panel is open or not', () => {
      contentSearchState.resultFilter.isPanelOpen = true;

      const result = ResultFilterQuery.getResultFilterPanelOpen(contentSearchState);
      expect(result).toBeTruthy();
    });
  });

  describe('getIsResultFiltersLoading', () => {
    it('should return result filters are loading or not', () => {
      contentSearchState.resultFilter.isResultFiltersLoading = true;

      const result = ResultFilterQuery.getIsResultFiltersLoading(contentSearchState);
      expect(result).toBeTruthy();
    });
  });

  describe('getResultFilterCategories', () => {
    it('should return result filter categories', () => {
      contentSearchState.resultFilter.filterCategories = [{ filterTitle: 'Item Type', filterItems: ['cable'] }];

      const result = ResultFilterQuery.getResultFilterCategories(contentSearchState);
      expect(result).toEqual([{ filterTitle: 'Item Type', filterItems: ['cable'] }]);
    });
  });
});
