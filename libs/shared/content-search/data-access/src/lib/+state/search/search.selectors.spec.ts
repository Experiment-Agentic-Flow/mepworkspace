import { ContentSearchState } from '../content-search.reducer';
import { initialSearchState } from './search.reducer';
import * as SearchQuery from './search.selectors';

describe('search selectors', () => {
  let storeState: { contentSearch: Partial<ContentSearchState> };

  beforeEach(() => {
    storeState = {
      contentSearch: {
        search: {
          ...initialSearchState,
        },
      },
    };
  });

  describe('getIsSearching', () => {
    it('should return the search in progress flag ', () => {
      storeState.contentSearch.search.isSearching = true;
      const result = SearchQuery.getIsSearching(storeState);
      expect(result).toEqual(true);
    });
  });

  describe('getSearchTerm', () => {
    it('should return the current search term', () => {
      storeState.contentSearch.search.searchTerm = 'search-term';
      const result = SearchQuery.getSearchTerm(storeState);
      expect(result).toEqual('search-term');
    });
  });

  describe('getSearchResults', () => {
    it('should return a list of search results', () => {
      storeState.contentSearch.search.searchResults = [{ id: 'search-result-1' }, { id: 'search-result-2' }];
      const result = SearchQuery.getSearchResults(storeState);
      expect(result).toEqual([{ id: 'search-result-1' }, { id: 'search-result-2' }]);
    });
  });

  describe('getSelectedSearchResults', () => {
    it('should return a list of the selected search results', () => {
      storeState.contentSearch.search.searchResults = [
        { id: 'search-result-1' },
        { id: 'search-result-2' },
        { id: 'search-result-3' },
      ];
      storeState.contentSearch.search.selectedSearchResultsKeys = ['search-result-2', 'search-result-3'];

      const result = SearchQuery.getSelectedSearchResults(storeState);
      expect(result).toEqual([{ id: 'search-result-2' }, { id: 'search-result-3' }]);
    });

    it('should return an empty list of when there are no selected search results', () => {
      storeState.contentSearch.search.searchResults = [{ id: 'search-result-1' }, { id: 'search-result-2' }, { id: 'search-result-3' }];
      storeState.contentSearch.search.selectedSearchResultsKeys = [];
      const result = SearchQuery.getSelectedSearchResults(storeState);
      expect(result).toEqual([]);
    });
  });

  describe('getTotalResultsCount', () => {
    it('should return the total count of search results', () => {
      storeState.contentSearch.search.totalResultsCount = 9;
      const result = SearchQuery.getTotalResultsCount(storeState);
      expect(result).toEqual(9);
    });
  });

  describe('getPageNumber', () => {
    it('should return the page number of search results paging', () => {
      storeState.contentSearch.search.pageNumber = 1;
      const result = SearchQuery.getPageNumber(storeState);
      expect(result).toEqual(1);
    });
  });

  describe('getPageSize', () => {
    it('should return the current page size', () => {
      storeState.contentSearch.search.pageSize = 10;
      const result = SearchQuery.getPageSize(storeState);
      expect(result).toEqual(10);
    });
  });
});
