import { ContentSearchState } from '../content-search.reducer';
import { initialFilterState } from './search-filter.reducer';
import * as SearchfilterQuery from './search-filter.selectors';

describe('search filter selectors', () => {
  let contentSearchState: ContentSearchState;

  beforeEach(() => {
    contentSearchState = <any>{
      filters: {
        ...initialFilterState,
      },
    };
  });

  describe('getFilterCategories', () => {
    it('should return the list of filter categories', () => {
      contentSearchState.filters.filterCategories = <any>[
        { id: 'cat-1', filterHeading: 'cat-one' },
        { id: 'cat-2', filterHeading: 'cat-two' },
      ];

      const result = SearchfilterQuery.getFilterCategories(contentSearchState);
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
      contentSearchState.filters.filterCategories = mockFilters;
      contentSearchState.filters.selectedFilterKeys = ['filter-b', 'filter-c'];
      const result = SearchfilterQuery.getSelectedFilterCategories(contentSearchState);
      expect(result).toEqual(<any>[{ id: 'filter-b', children: [{ id: 'filter-c' }] }, { id: 'filter-c' }]);
    });

    it('should return an empty list of when there are no selected filters', () => {
      contentSearchState.filters.filterCategories = <any>[
        { id: 'filter-1' },
        { id: 'filter-2' },
        { id: 'filter-3' },
      ];
      contentSearchState.filters.selectedFilterKeys = [];
      const result = SearchfilterQuery.getSelectedFilterCategories(contentSearchState);
      expect(result).toEqual([]);
    });
  });

  describe('getIsLoadingFilters', () => {
    it('should return the filters loading flag', () => {
      contentSearchState.filters.isLoadingFilters = true;
      const result = SearchfilterQuery.getIsLoadingFilters(contentSearchState);
      expect(result).toEqual(true);
    });
  });
});
