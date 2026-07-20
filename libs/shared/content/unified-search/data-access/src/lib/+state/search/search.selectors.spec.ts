import { ContentSearchState } from '../content-search.reducer';
import { initialSearchState } from './search.reducer';
import * as SearchQuery from './search.selectors';

describe('search selectors', () => {
  let contentSearchState: ContentSearchState;

  beforeEach(() => {
    contentSearchState = <any>{
      search: {
        ...initialSearchState,
      },
    };
  });

  describe('getIsSearchResultsCleared', () => {
    it('should return the search results cleared flag ', () => {
      contentSearchState.search.searchResultsCleared = true;
      const result = SearchQuery.getSearchResultsCleared(contentSearchState);
      expect(result).toEqual(true);
    });
  });

  describe('getIsSearching', () => {
    it('should return the search in progress flag ', () => {
      contentSearchState.search.isSearching = true;
      const result = SearchQuery.getIsSearching(contentSearchState);
      expect(result).toEqual(true);
    });
  });

  describe('getSearchTerm', () => {
    it('should return the current search term', () => {
      contentSearchState.search.searchTerm = 'search-term';
      const result = SearchQuery.getSearchTerm(contentSearchState);
      expect(result).toEqual('search-term');
    });
  });

  describe('getSearchResults', () => {
    it('should return a list of search results', () => {
      contentSearchState.search.searchResults = [{ id: 'search-result-1' }, { id: 'search-result-2' }];
      const result = SearchQuery.getSearchResults(contentSearchState);
      expect(result).toEqual([{ id: 'search-result-1' }, { id: 'search-result-2' }]);
    });
  });

  describe('getSelectedSearchResults', () => {
    it('should return a list of the selected search results', () => {
      contentSearchState.search.searchResults = [
        { id: 'search-result-1' },
        { id: 'search-result-2' },
        { id: 'search-result-3' },
      ];
      contentSearchState.search.selectedSearchResultsKeys = [{ id: 'search-result-2' }, { id: 'search-result-3' }];

      const result = SearchQuery.getSelectedSearchResults(contentSearchState);
      expect(result).toEqual([{ id: 'search-result-2' }, { id: 'search-result-3' }]);
    });

    it('should return an empty list of when there are no selected search results', () => {
      contentSearchState.search.searchResults = [
        { id: 'search-result-1' },
        { id: 'search-result-2' },
        { id: 'search-result-3' },
      ];
      contentSearchState.search.selectedSearchResultsKeys = null;
      const result = SearchQuery.getSelectedSearchResults(contentSearchState);
      expect(result).toEqual([]);
    });
  });

  describe('getTotalResultsCount', () => {
    it('should return the total count of search results', () => {
      contentSearchState.search.totalResultsCount = 9;
      const result = SearchQuery.getTotalResultsCount(contentSearchState);
      expect(result).toEqual(9);
    });
  });

  describe('getPageNumber', () => {
    it('should return the page number of search results paging', () => {
      contentSearchState.search.pageNumber = 1;
      const result = SearchQuery.getPageNumber(contentSearchState);
      expect(result).toEqual(1);
    });
  });

  describe('getPageSize', () => {
    it('should return the current page size', () => {
      contentSearchState.search.pageSize = 10;
      const result = SearchQuery.getPageSize(contentSearchState);
      expect(result).toEqual(10);
    });
  });

  describe('getSearchFailed', () => {
    [true, false].forEach((testCase) => {
      it('should return the current status of search', () => {
        contentSearchState.search.searchFailed = testCase;
        const result = SearchQuery.getSearchFailed(contentSearchState);
        expect(result).toEqual(testCase);
      });
    });
  });

  describe('getResultDetails', () => {
    it('should return the result details for a given assembly ID', () => {
      contentSearchState.search.resultDetails = [{ id: 'id', items: [{ id: 'id', productName: 'name' }] }];
      const result = SearchQuery.getResultDetails(contentSearchState);
      expect(result).toEqual([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
    });
  });
});
