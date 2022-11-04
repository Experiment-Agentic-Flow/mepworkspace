import { ContentSearchScopedState, getFeatureState } from '../content-search.reducer';
import { initialFilterState } from '../filters/search-filter.reducer';
import { initialSearchProviderState } from '../providers/search-provider.reducer';
import { initialResultsFilterState } from '../results-filter/results-filter.reducer';
import { initialSearchState } from '../search/search.reducer';
import * as ScopeQuery from './scope.selectors';

describe('scope selectors', () => {
  let storeState: { contentSearch: ContentSearchScopedState };
  beforeEach(() => {
    storeState = {
      contentSearch: {
        ['scopeA']: {
          filters: undefined,
          providers: undefined,
          search: undefined,
          resultsFilter: undefined,
        },
        ['scopeB']: {
          filters: initialFilterState,
          providers: initialSearchProviderState,
          search: initialSearchState,
          resultsFilter: initialResultsFilterState,
        },
      },
    };
  });

  describe('getScopedFeatureState', () => {
    it('should return the feature state for the specified scope', () => {
      const scopeFeatureSelector = ScopeQuery.getScopedFeatureState('scopeB', getFeatureState);
      const scopeState = scopeFeatureSelector(storeState);
      expect(scopeState).toEqual(storeState.contentSearch['scopeB']);
    });
  });
});
