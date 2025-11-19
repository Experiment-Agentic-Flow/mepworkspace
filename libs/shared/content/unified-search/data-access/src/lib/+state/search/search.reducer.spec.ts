import { SearchState, searchReducer, initialSearchState } from './search.reducer';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import * as SearchActions from './search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

describe('Content Search Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = searchReducer(undefined, action);

    expect(newState).toBe(initialSearchState);
  });

  describe('loadSearchResultsSuccess', () => {
    it('should replace the existing search results with the new list of results', () => {
      const initialState: SearchState = <any>{
        searchResults: [{ id: 'search-a-result-1' }, { id: 'search-a-result-2' }],
      };
      const action = SearchActions.loadSearchResultsSuccess({
        results: [{ id: 'search-b-result-1' }, { id: 'search-b-result-2' }],
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual([{ id: 'search-b-result-1' }, { id: 'search-b-result-2' }]);
    });

    it('should flag the search as no longer being in progress when the search completes', () => {
      const initialState: SearchState = <any>{ isSearching: true };
      const action = SearchActions.loadSearchResultsSuccess({ results: ['search-b-result-1', 'search-b-result-2'] });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should reset the search results cleared flag when the search completes', () => {
      const initialState: SearchState = <any>{ searchResultsCleared: true };
      const action = SearchActions.loadSearchResultsSuccess({ results: ['search-b-result-1', 'search-b-result-2'] });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResultsCleared).toBeFalse();
    });
  });

  describe('loadSearchResultsFailed', () => {
    it('should flag the search as no longer being in progress when the search fails', () => {
      const initialState: SearchState = <any>{ isSearching: true };
      const action = SearchActions.loadSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });
  });

  describe('searchTermUpdated', () => {
    it('should update the existing search term in state', () => {
      const initialState: SearchState = <any>{ searchTerm: 'search-term-1' };
      const action = SearchActions.searchTermUpdated({ searchTerm: 'search-term-2' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('search-term-2');
    });

    it('should flag the search as being in progress', () => {
      const initialState: SearchState = <any>{ isSearching: false };
      const action = SearchActions.searchTermUpdated({ searchTerm: 'search-term' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });

    it('should clear any search results when the search term is cleared', () => {
      const initialState: SearchState = <any>{ searchResults: ['1'] };
      const action = SearchActions.searchTermUpdated({ searchTerm: '' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResults).toEqual([]);
    });

    it('should clear any selected search results', () => {
      const initialState: SearchState = <any>{ selectedSearchResultsKeys: ['1'] };
      const action = SearchActions.searchTermUpdated({ searchTerm: 'search-term' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });

    it('should flag results as having been cleared when term is empty', () => {
      const initialState = <SearchState>{ searchResultsCleared: false };
      const action = SearchActions.searchTermUpdated({ searchTerm: '' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResultsCleared).toBeTrue();
    });

    it('should NOT flag results as having been cleared when term has a value', () => {
      const initialState = <SearchState>{ searchResultsCleared: false };
      const action = SearchActions.searchTermUpdated({ searchTerm: 'search term' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResultsCleared).toBeFalse();
    });

    it('should keep the existing page size when search term is updated', () => {
      const initialState = <SearchState>{ pageSize: 20 };
      const action = SearchActions.searchTermUpdated({ searchTerm: 'search-term' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.pageSize).toEqual(20);
    });
  });

  describe('pageSizeUpdated', () => {
    it('should update the existing page size in the state', () => {
      const initialState: SearchState = <any>{ pageSize: 50 };
      const action = SearchActions.pageSizeUpdated({ pageSize: 10 });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.pageSize).not.toBe(initialState.pageSize);
      expect(newState.pageSize).toEqual(10);
    });
  });

  describe('searchResultsPageChanged', () => {
    it('should update the searching flag as in progress', () => {
      const initialState: SearchState = <any>{ isSearching: false };
      const action = SearchActions.searchResultsPageChanged({ pageNumber: 2, pageSize: 4 });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });
  });

  describe('loadPagedSearchResultsSuccess', () => {
    it('should update the searching flag as NOT in progress', () => {
      const initialState = <SearchState>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 0,
        results: [],
        totalCount: 0,
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should set appropriate values to searchResults, totalCount, pageNumber', () => {
      const initialState = <SearchState>{
        searchResults: [],
        pageNumber: 0,
        isSearching: true,
        searchFailed: false,
      };
      const action = SearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 1,
        results: [{ id: '1' }, { id: '2' }],
        totalCount: 9,
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
      expect(newState.searchResults).toEqual([{ id: '1' }, { id: '2' }]);
      expect(newState.totalResultsCount).toBe(9);
      expect(newState.pageNumber).toBe(1);
    });

    it('should set status of search for not failing', () => {
      const initialState = <SearchState>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 0,
        results: [],
        totalCount: 0,
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchFailed).toBeFalsy();
    });

    it('should reset the search results cleared flag when the search completes', () => {
      const initialState: SearchState = <SearchState>{ searchResultsCleared: true };
      const action = SearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 0,
        results: [],
        totalCount: 0,
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResultsCleared).toBeFalse();
    });
  });

  describe('loadPagedSearchResultsFailed', () => {
    it('should flag the search as no longer being in progress', () => {
      const initialState = <SearchState>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should clear the search results', () => {
      const initialState = <SearchState>{ searchResults: [{ id: '1' }] };
      const action = SearchActions.loadPagedSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResults.length).toEqual(0);
    });

    it('should set status of search for failing', () => {
      const initialState = <SearchState>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchFailed).toBeTrue();
    });
  });

  describe('clearState, searchCancelled, searchProviderSelected, filterCategoriesSelected, loadFilterCategoriesSuccess', () => {
    [
      SearchActions.clearState(),
      SearchActions.searchCancelled(),
      SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' }),
      SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: ['1'] }),
      SearchFilterActions.loadFilterCategoriesSuccess({ filters: [] }),
    ].forEach((action) => {
      it('should clear the search state and mark the the search results as having been cleared', () => {
        const initialState: SearchState = <any>{
          searchResultsCleared: false,
          isSearching: true,
          searchResults: ['1'],
          selectedSearchResultsKeys: ['1'],
          searchTerm: 'search-term',
          pageSize: 12,
          pageNumber: 5,
          totalResultsCount: 100,
        };

        const newState: SearchState = searchReducer(initialState, action);

        expect(newState).toEqual({ ...initialSearchState, searchResultsCleared: true, pageSize: 12 });
      });
    });
  });

  describe('searchResultsSelected', () => {
    it('should update the selected search results', () => {
      const initialState: SearchState = <any>{ isSearching: true };
      const action = SearchActions.searchResultsSelected([{ id: 'key-1' }, { id: 'key-2' }]);
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([{ id: 'key-1' }, { id: 'key-2' }]);
    });
  });

  describe('clearSearchResultsKeys', () => {
    it('should clear the search results keys', () => {
      const initialState: SearchState = <any>{ selectedSearchResultsKeys: ['key1', 'key2'] };
      const action = SearchActions.clearSearchResultsKeys();

      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });
  });

  describe('filterSearch', () => {
    it('should update the searching flag as in progress', () => {
      const initialState: SearchState = <any>{ filterCategories: [], isSearching: false };
      const action = SearchFilterActions.filterSearch();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });

    it('should clear the existing search results and update mark the results as having been cleared', () => {
      const initialState: SearchState = <any>{ filterCategories: [], searchResults: [{}], searchResultsCleared: false };
      const action = SearchFilterActions.filterSearch();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResultsCleared).toBeTruthy();
      expect(newState.searchResults.length).toEqual(0);
    });
  });

  describe('clearFiltersApplied', () => {
    it('should reset page number to 1 when clear all result filters', () => {
      const initialState: SearchState = <any>{ pageNumber: 7 };
      const action = ResultFilterActions.clearFiltersApplied();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.pageNumber).toEqual(1);
    });
  });

  describe('clearSelectedFilter', () => {
    it('should reset page number to 1 when clear selected result filter', () => {
      const initialState: SearchState = <any>{ pageNumber: 7 };
      const action = ResultFilterActions.clearSelectedFilter({ selectedFilter: 'filter1' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.pageNumber).toEqual(1);
    });
  });

  describe('resultFiltersApplied', () => {
    it('should reset page number to 1 when result filters are applied', () => {
      const initialState: SearchState = <any>{ pageNumber: 7 };
      const action = ResultFilterActions.resultFiltersApplied({
        filterCategories: [
          { filterItems: ['filter-item-1'], filterKey: 'filter-key-1', filterTitle: 'filter-title-1' },
        ],
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.pageNumber).toEqual(1);
    });
  });

  describe('loadResultDetailsSuccess', () => {
    it('should update the search results details', () => {
      const initialState: SearchState = <any>{ resultDetails: [] };
      const action = SearchActions.loadResultDetailsSuccess({
        itemId: 'id',
        result: [{ id: 'id', productName: 'name' }],
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.resultDetails).toEqual([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
    });

    it('should not update the search results details when already present', () => {
      const initialState: SearchState = <any>{
        resultDetails: [{ id: 'id', items: [{ id: 'id', productName: 'name' }] }],
      };
      const action = SearchActions.loadResultDetailsSuccess({
        itemId: 'id',
        result: [{ id: 'id', productName: 'name' }],
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.resultDetails).toEqual([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
    });
  });

  describe('loadResultDetailsFailed', () => {
    it('should update the search results details', () => {
      const initialState: SearchState = <any>{ resultDetails: [] };
      const action = SearchActions.loadResultDetailsFailed({ itemId: 'id' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.resultDetails).toEqual([{ id: 'id', items: [] }]);
    });

    it('should not update the search results details when already present', () => {
      const initialState: SearchState = <any>{
        resultDetails: [{ id: 'id', items: [{ id: 'id', productName: 'name' }] }],
      };
      const action = SearchActions.loadResultDetailsFailed({ itemId: 'id' });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.resultDetails).toEqual([{ id: 'id', items: [{ id: 'id', productName: 'name' }] }]);
    });
  });
});
