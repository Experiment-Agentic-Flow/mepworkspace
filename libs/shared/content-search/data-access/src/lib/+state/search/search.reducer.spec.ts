import {
  SearchState,
  searchReducer,
  initialSearchState,
  defaultSearchResultsState,
} from './search.reducer';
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
  });

  describe('pageSizeUpdated', () => {
    it('should update the existing page size in the state', () => {
      const initialState: SearchState = <any>{ pageSize: 49 };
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
      const initialState: SearchState = <any>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 0,
        results: [],
        totalCount: 0,
      });
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should set appropriate values to searchResults, totalCount, pageNumber', () => {
      const initialState: SearchState = <any>{
        searchResults: [],
        totalCount: 0,
        pageNumber: 0,
        isSearching: true,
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
  });

  describe('loadPagedSearchResultsFailed', () => {
    it('should flag the search as no longer being in progress', () => {
      const initialState: SearchState = <any>{ searchResults: [], isSearching: true };
      const action = SearchActions.loadPagedSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should clear the search results', () => {
      const initialState: SearchState = <any>{ searchResults: [{ id: '1' }] };
      const action = SearchActions.loadPagedSearchResultsFailed();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchResults.length).toEqual(0);
    });
  });

  describe('cancelSearch', () => {
    it('should clear the existing search term in state', () => {
      const initialState: SearchState = <any>{ searchTerm: 'search-term-1' };
      const action = SearchActions.searchCancelled#();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('');
    });

    it('should update the searching flag as NOT in progress', () => {
      const initialState: SearchState = <any>{ isSearching: true };
      const action = SearchActions.searchCancelled#();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should reset the search results state to default', () => {
      const initialState: SearchState = <any>{
        pageNumber: 2,
        searchResults: [{}],
        selectedSearchResultsKeys: ['existing-result'],
        totalResultsCount: 10,
      };
      const action = SearchActions.searchCancelled#();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState).toEqual(jasmine.objectContaining(defaultSearchResultsState));
    });
  });

  describe('clearState', () => {
    it('should reset the entire search state to default', () => {
      const initialState: SearchState = <any>{
        isSearching: true,
        searchResults: ['1'],
        selectedSearchResultsKeys: ['1'],
        searchTerm: 'search-term',
        pageSize: 12,
        pageNumber: 5,
        totalResultsCount: 100,
      };
      const action = SearchActions.clearState();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState).toEqual(initialSearchState);
    });
  });

  describe('searchResultsSelected', () => {
    it('should update the selected seacrh results', () => {
      const initialState: SearchState = <any>{ isSearching: true };
      const action = SearchActions.searchResultsSelected(['key-1', 'key-2']);
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual(['key-1', 'key-2']);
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

    it('should reset the search results state to default', () => {
      const initialState: SearchState = <any>{
        pageNumber: 2,
        searchResults: [{}],
        selectedSearchResultsKeys: ['existing-result'],
        totalResultsCount: 10,
      };
      const action = SearchFilterActions.filterSearch();
      const newState: SearchState = searchReducer(initialState, action);

      expect(newState).toEqual(jasmine.objectContaining(defaultSearchResultsState));
    });
  });

  describe('non search actions', () => {
    describe('searchProviderSelected', () => {
      it('should re-initialize the search state', () => {
        const initialState: SearchState = <any>{
          isSearching: true,
          searchResults: ['1'],
          selectedSearchResultsKeys: ['1'],
          searchTerm: 'search-term',
          pageSize: 12,
          pageNumber: 5,
          totalResultsCount: 100,
        };
        const action = SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' });
        const newState: SearchState = searchReducer(initialState, action);
  
        expect(newState).toEqual(initialSearchState);
      });
    });
  
    describe('filterCategoriesAutoSelected', () => {
      it('should update the searching flag as NOT in progress', () => {
        const initialState: SearchState = <any>{
          isSearching: true,
        };
        const action = SearchFilterActions.filterCategoriesAutoSelected({ selectedFilterIds: [] });
        const newState: SearchState = searchReducer(initialState, action);
  
        expect(newState.isSearching).toBeFalsy();
      });
  
      it('should reset the search results state to default', () => {
        const initialState: SearchState = <any>{
          pageNumber: 2,
          searchResults: [{}],
          selectedSearchResultsKeys: ['existing-result'],
          totalResultsCount: 10,
        };
        const action = SearchFilterActions.filterCategoriesAutoSelected({ selectedFilterIds: [] });
        const newState: SearchState = searchReducer(initialState, action);
  
        expect(newState).toEqual(jasmine.objectContaining(defaultSearchResultsState));
      });
    });
  
    describe('filterCategoriesSelected', () => {
      it('should update the searching flag as NOT in progress', () => {
        const initialState: SearchState = <any>{
          isSearching: true,
        };
        const action = SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: [] });
        const newState: SearchState = searchReducer(initialState, action);
  
        expect(newState.isSearching).toBeFalsy();
      });
  
      it('should reset the search results state to default', () => {
        const initialState: SearchState = <any>{
          pageNumber: 2,
          searchResults: [{}],
          selectedSearchResultsKeys: ['existing-result'],
          totalResultsCount: 10,
        };
        const action = SearchFilterActions.filterCategoriesSelected({ selectedFilterIds: [] });
        const newState: SearchState = searchReducer(initialState, action);
  
        expect(newState).toEqual(jasmine.objectContaining(defaultSearchResultsState));
      });
    });
  });
  
});
