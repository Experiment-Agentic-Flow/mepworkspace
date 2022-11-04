import { ContentSearchState } from '../content-search.reducer';
import { initialResultsFilterState } from './results-filter.reducer';
import * as ResultsFilterQuery from './results-filter.selectors';

describe('results filter selectors', () => {
  let contentSearchState: ContentSearchState;

  beforeEach(() => {
    contentSearchState = {
      resultsFilter: {
        ...initialResultsFilterState,
      },
    } as ContentSearchState;
  });

  describe('getResultsFilterPanelOpen', () => {
    it('should return results filter panel is open or not', () => {
      contentSearchState.resultsFilter.isPanelOpen = true;

      const result = ResultsFilterQuery.getResultsFilterPanelOpen(contentSearchState);
      expect(result).toBeTruthy();
    });
  });
});
