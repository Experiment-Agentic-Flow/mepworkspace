import { ContentSearchState } from '../content-search.reducer';
import { initialFilterState } from './search-filter.reducer';
import * as SearchfilterQuery from './search-filter.selectors';

describe('search filter selectors', () => {
  let storeState: { contentSearch: Partial<ContentSearchState> };

  beforeEach(() => {
    storeState = {
      contentSearch: {
        filters: {
          ...initialFilterState,
        },
      },
    };
  });

  describe('getFilterCategories', () => {
    it('should return the list of filter categories', () => {
      storeState.contentSearch.filters.filterCategories = <any>[
        { id: 'cat-1', filterHeading: 'cat-one' },
        { id: 'cat-2', filterHeading: 'cat-two' },
      ];

      const result = SearchfilterQuery.getFilterCategories(storeState);
      expect(result).toEqual(<any>[
        { id: 'cat-1', filterHeading: 'cat-one' },
        { id: 'cat-2', filterHeading: 'cat-two' },
      ]);
    });
  });

  describe('getSelectedFilterCategories', () => {
    it('should return a flat list of selected filters', () => {
      const mockFilters = <any>[
        {
          id: 'filter-a',
          children: [
            {
              id: 'filter-b',
              children: [
                {
                  id: 'filter-c',
                },
              ],
            },
          ],
        },
        { id: 'filter-d' },
      ];
      storeState.contentSearch.filters.filterCategories = mockFilters;
      storeState.contentSearch.filters.selectedFilterKeys = ['filter-b', 'filter-c'];
      const result = SearchfilterQuery.getSelectedFilterCategories(storeState);
      expect(result).toEqual(<any>[{ id: 'filter-b', children: [{ id: 'filter-c' }] }, { id: 'filter-c' }]);
    });

    it('should return an empty list of when there are no selected filters', () => {
      storeState.contentSearch.filters.filterCategories = <any>[{ id: 'filter-1' }, { id: 'filter-2' }, { id: 'filter-3' }];
      storeState.contentSearch.filters.selectedFilterKeys = [];
      const result = SearchfilterQuery.getSelectedFilterCategories(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getIsLoadingFilters', () => {
    it('should return the filters loading flag', () => {
      storeState.contentSearch.filters.isLoadingFilters = true;
      const result = SearchfilterQuery.getIsLoadingFilters(storeState);
      expect(result).toEqual(true);
    });
  });
});
