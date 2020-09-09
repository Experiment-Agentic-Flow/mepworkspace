import { contentSearchQuery } from './content-search.selectors';

describe('content search selectors', () => {
  describe('getIsSearching', () => {
    it('should return the search in progress flag ', () => {
      const storeState = {
        contentSearch: {
          isSearching: true
        }
      };
      const result = contentSearchQuery.getIsSearching(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getSearchTerm', () => {
    it('should return the current search term', () => {
      const storeState = {
        contentSearch: {
          searchTerm: 'search-term'
        }
      };
      const result = contentSearchQuery.getSearchTerm(storeState);
      expect(result).toEqual('search-term');
    });
  });

  describe('getSearchResults', () => {
    it('should return a list of search results', () => {
      const storeState = {
        contentSearch: {
          searchResults: [{ id: 'search-result-1' }, { id: 'search-result-2' }]
        }
      };
      const result = contentSearchQuery.getSearchResults(storeState);
      expect(result).toEqual([{ id: 'search-result-1' }, { id: 'search-result-2' }]);
    });
  });

  describe('getSelectedSearchResults', () => {
    it('should return a list of the selected search results', () => {
      const storeState = {
        contentSearch: {
          searchResults: [{ id: 'search-result-1' }, { id: 'search-result-2' }, { id: 'search-result-3' }],
          selectedSearchResultsKeys: ['search-result-2', 'search-result-3']
        }
      };
      const result = contentSearchQuery.getSelectedSearchResults(storeState);
      expect(result).toEqual([{ id: 'search-result-2' }, { id: 'search-result-3' }]);
    });

    it('should return an empty list of when there are no selected search results', () => {
      const storeState = {
        contentSearch: {
          searchResults: [{ id: 'search-result-1' }, { id: 'search-result-2' }, { id: 'search-result-3' }],
          selectedSearchResultsKeys: []
        }
      };
      const result = contentSearchQuery.getSelectedSearchResults(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getContentProviders', () => {
    it('should return a list of available content providers', () => {
      const storeState = {
        contentSearch: {
          contentProviders: [{ id: '1', name: 'provider-1' }, { id: '2', name: 'provider-2' }]
        }
      };
      const result = contentSearchQuery.getContentProviders(storeState);
      expect(result).toEqual([{ id: '1', name: 'provider-1' }, { id: '2', name: 'provider-2' }]);
    });
  });

  describe('getSelectedProvider', () => {
    it('should return the currently selected content provider id', () => {
      const storeState = {
        contentSearch: {
          selectedProviderId: 'providerid'
        }
      };
      const result = contentSearchQuery.getSelectedProvider(storeState);
      expect(result).toEqual('providerid');
    });
  });

  describe('getTotalResultsCount', () => {
    it('should return the total count of search results', () => {
      const storeState = {
        contentSearch: {
          totalResultsCount: 9
        }
      };
      const result = contentSearchQuery.getTotalResultsCount(storeState);
      expect(result).toEqual(9);
    });
  });

  describe('getPageNumber', () => {
    it('should return the page number of search results paging', () => {
      const storeState = {
        contentSearch: {
          pageNumber: 1
        }
      };
      const result = contentSearchQuery.getPageNumber(storeState);
      expect(result).toEqual(1);
    });
  });

  describe('getFilterCategories', () => {
    it('should return the list of filter categories', () => {
      const storeState = {
        contentSearch: {
          filterCategories: [{ id: 'cat-1', filterHeading: 'cat-one' }, { id: 'cat-2', filterHeading: 'cat-two' }]
        }
      };
      const result = contentSearchQuery.getFilterCategories(storeState);
      expect(result).toEqual(<any>[
        { id: 'cat-1', filterHeading: 'cat-one' },
        { id: 'cat-2', filterHeading: 'cat-two' }
      ]);
    });
  });

  describe('getSelectedFilterCategories', () => {
    it('should return a flat list of selected filters', () => {
      const mockFilters = [
        {
          id: 'filter-a',
          children: [
            {
              id: 'filter-b',
              children: [
                {
                  id: 'filter-c'
                }
              ]
            }
          ]
        },
        { id: 'filter-d' }
      ];
      const storeState = {
        contentSearch: {
          filterCategories: mockFilters,
          selectedFilterKeys: ['filter-b', 'filter-c']
        }
      };
      const result = contentSearchQuery.getSelectedFilterCategories(storeState);
      expect(result).toEqual(<any>[
        { id: 'filter-b', children: [{ id: 'filter-c' }] },
        { id: 'filter-c' }
      ]);
    });

    it('should return an empty list of when there are no selected filters', () => {
      const storeState = {
        contentSearch: {
          filterCategories: [{ id: 'filter-1' }, { id: 'filter-2' }, { id: 'filter-3' }],
          selectedFilterKeys: []
        }
      };
      const result = contentSearchQuery.getSelectedFilterCategories(storeState);
      expect(result).toEqual([]);
    });

    it('should return an empty breadcrumb list when there are no selected filters', () => {
      const storeState = {
        contentSearch: {
          filterCategories: [{ id: 'filter-1' }, { id: 'filter-2' }, { id: 'filter-3' }],
          selectedFilterKeys: []
        }
      };
      const result = contentSearchQuery.getFilterBreadcrumbList(storeState);
      expect(result).toEqual([]);
    });

    it('should return a breadcrumb list when there are selected filters', () => {
      const storeState = {
        contentSearch: {
          filterCategories: [{ id: 'filter-1' }, { id: 'filter-2' }, { id: 'filter-3' }],
          selectedFilterKeys: ['filter-1']
        }
      };
      const result = contentSearchQuery.getFilterBreadcrumbList(storeState);
      expect(result.length).toEqual(1);
    });
  });

  describe('getIsLoadingFilters', () => {
    it('should return the filters loading flag', () => {
      const storeState = {
        contentSearch: {
          isLoadingFilters: true
        }
      };
      const result = contentSearchQuery.getIsLoadingFilters(storeState);
      expect(result).toEqual(true);
    });
  });
});
