import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { SEARCH_FEATURE_KEY, Vendorweb3dSearchState } from './search.reducer';
import { getSearchState, searchQuery } from './search.selectors';

describe('Search Selectors', () => {
  let storeState: {
    search: Vendorweb3dSearchState;
  };

  beforeEach(() => {
    storeState = {
      search: {
        searchBreadcrumbs: [],
      },
    };
  });

  describe('getSearchState', () => {
    it('should select the feature state', () => {
      const mockSearchState: Vendorweb3dSearchState = {
        searchBreadcrumbs: [],
      };
      const state = {
        [SEARCH_FEATURE_KEY]: mockSearchState,
      };

      const result = getSearchState(state);

      expect(result).toBe(mockSearchState);
    });
  });

  describe('getSearchBreadcrumbs', () => {
    it('should return search breadcrumbs', () => {
      storeState = {
        search: {
          ...storeState.search,
          searchBreadcrumbs: [{ name: 'search', path: '/search' }],
        },
      };
      const result = searchQuery.getSearchBreadcrumbs(storeState);

      expect(result).toEqual([{ name: 'search', path: '/search' }]);
    });
  });
});
