import {
  ContentSearchState,
  contentSearchReducer,
  initialState as reducerInitialState
} from './content-search.reducer';
import * as ContentSearchActions from './content-search.actions';

describe('Content Search Reducer', () => {
  beforeEach(() => { });

  it('should return initial state', () => {
    const action = {} as any;
    const newState = contentSearchReducer(undefined, action);

    expect(newState).toBe(reducerInitialState);
  });

  describe('addSearchProvider', () => {
    it('should update the providers list to be a new list that contains both the existing providers and the one being added', () => {
      const initialState: ContentSearchState = <any>{ searchProviders: [{ id: '1', name: 'provider 1', key: 'provider-1-key' }] };
      const payload = { id: '2', name: 'provider 2', key: 'provider-2-key' };
      const action = ContentSearchActions.addSearchProvider(payload);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchProviders).not.toBe(initialState.searchProviders);
      expect(newState.searchProviders).toEqual([
        { id: '1', name: 'provider 1', key: 'provider-1-key' },
        { id: '2', name: 'provider 2', key: 'provider-2-key' }]);
    });
  });

  describe('removeSearchProviders', () => {
    it('removes all providers', () => {
      const initialState: ContentSearchState = <any>{ searchProviders: [{ id: '1', name: 'Item Library' }, { id: '2', name: 'Topaz' }] };
      const action = ContentSearchActions.removeSearchProviders();

      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchProviders).toEqual([]);
    })
  });

  describe('selectSearchProvider', () => {
    it('should update the selectedProviderId', () => {
      const initialState: ContentSearchState = <any>{ selectedProviderId: '' };
      const action = ContentSearchActions.selectSearchProvider('provider-id');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedProviderId).toEqual('provider-id');
    });

    it('should set filterCategories and searchresults to an empty array and isloadingFilters to false', () => {
      const initialState: ContentSearchState = <any>{
        filterCategories: ['1'],
        searchResults: ['1'],
        isLoadingFilters: true
      };
      const action = ContentSearchActions.selectSearchProvider('provider-id');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories).toEqual([]);
      expect(newState.searchResults).toEqual([]);
      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('loadSearchResultsSuccess', () => {
    it('should replace the existing search results with the new list of results', () => {
      const initialState: ContentSearchState = <any>{
        searchResults: [{ id: 'search-a-result-1' }, { id: 'search-a-result-2' }]
      };
      const action = ContentSearchActions.loadSearchResultsSuccess([
        { id: 'search-b-result-1' },
        { id: 'search-b-result-2' }
      ]);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual([{ id: 'search-b-result-1' }, { id: 'search-b-result-2' }]);
    });

    it('should flag the search as no longer being in progress when the search completes', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.loadSearchResultsSuccess(['search-b-result-1', 'search-b-result-2']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should flag the search as no longer being in progress when the search fails', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.loadSearchResultsFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });
  });

  describe('updateSearchTerm', () => {
    it('should update the existing search term in state', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], searchTerm: 'search-term-1' };
      const action = ContentSearchActions.updateSearchTerm('search-term-2');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('search-term-2');
    });

    it('should flag the search as being in progress', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], isSearching: false };
      const action = ContentSearchActions.updateSearchTerm('search-term');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });

    it('should clear any selected search results', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], selectedSearchResultsKeys: ['1'] };
      const action = ContentSearchActions.updateSearchTerm('search-term');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });

    it('should clear any selected filters', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], selectedFilterKeys: ['1'] };
      const action = ContentSearchActions.updateSearchTerm('search-term');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });
  });

  describe('updatePageSize', () => {
    it('should update the existing page size in the state', () => {
      const initialState: ContentSearchState = <any>{ pageSize: 60 };
      const action = ContentSearchActions.updatePageSize(10);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.pageSize).not.toBe(initialState.pageSize);
      expect(newState.pageSize).toEqual(10);
    });
  });

  describe('loadPagedSearchResults', () => {
    it('should flag the search as being in progress', () => {
      const initialState: ContentSearchState = <any>{ isSearching: false };
      const action = ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });
  });

  describe('loadPagedSearchResultsSuccess', () => {
    it('should flag the search as no longer being in progress', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 0,
        data: [],
        totalCount: 0
      });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should set appropriate values to searchResults, totalCount, pageNumber', () => {
      const initialState: ContentSearchState = <any>{
        searchResults: [],
        totalCount: 0,
        pageNumber: 0,
        isSearching: true
      };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({
        pageNumber: 1,
        data: [{ id: '1' }, { id: '2' }],
        totalCount: 9
      });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
      expect(newState.searchResults).toEqual([{ id: '1' }, { id: '2' }]);
      expect(newState.totalResultsCount).toBe(9);
      expect(newState.pageNumber).toBe(1);
    });
  });

  describe('loadPagedSearchResultsFailed', () => {
    it('should flag the search as no longer being in progress', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should clear the search results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [{ id: '1' }] };
      const action = ContentSearchActions.loadPagedSearchResultsFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults.length).toEqual(0);
    });
  });

  describe('cancelSearch', () => {
    it('should clear the existing search term in state', () => {
      const initialState: ContentSearchState = <any>{ searchTerm: 'search-term-1' };
      const action = ContentSearchActions.cancelSearch();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('');
    });

    it('should flag the search as no longer being in progress when the search is cancelled', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.cancelSearch();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should empty the existing search results in state', () => {
      const initialState: ContentSearchState = <any>{ searchResults: ['searchResults1', 'searchResults2'] };
      const action = ContentSearchActions.cancelSearch();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual([]);
    });

    it('should clear any selected search results', () => {
      const initialState: ContentSearchState = <any>{ selectedSearchResultsKeys: ['1'] };
      const action = ContentSearchActions.cancelSearch();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });
  });

  describe('clearState', () => {
    it('should clear the existing search term in state', () => {
      const initialState: ContentSearchState = <any>{ searchTerm: 'search-term-1' };
      const action = ContentSearchActions.clearState();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('');
    });

    it('should flag the search as no longer being in progress when the search is cancelled', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.clearState();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should empty the existing search results in state', () => {
      const initialState: ContentSearchState = <any>{ searchResults: ['searchResults1', 'searchResults2'] };
      const action = ContentSearchActions.clearState();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual([]);
    });

    it('should clear any selected search results', () => {
      const initialState: ContentSearchState = <any>{ selectedSearchResultsKeys: ['1'] };
      const action = ContentSearchActions.clearState();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    });
  });

  describe('searchResultsSelected', () => {
    it('should update the selected seacrh results', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.searchResultsSelected(['key-1', 'key-2']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual(['key-1', 'key-2']);
    });
  });

  describe('loadFilterCategories', () => {
    it('should set isLoadingFilters to true', () => {
      const initialState: ContentSearchState = <any>{
        isLoadingFilters: false
      };
      const action = ContentSearchActions.loadFilterCategories();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(true);
    });

  });

  describe('loadFilterCategoriesSuccess', () => {
    it('should create a new list of filter categories that contains the loaded categories', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [] };
      const action = ContentSearchActions.loadFilterCategoriesSuccess(<any>[
        { filterHeading: 'filter-heading', hasChildren: true }
      ]);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories).not.toBe(initialState.filterCategories);
      expect(newState.filterCategories).toEqual(<any>[{ filterHeading: 'filter-heading', hasChildren: true }]);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: ContentSearchState = <any>{ isLoadingFilters: true };
      const action = ContentSearchActions.loadFilterCategoriesSuccess([]);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('loadFilterCategoriesFailed', () => {
    it('should update the filter loading flag as not loading', () => {
      const initialState: ContentSearchState = <any>{ isLoadingFilters: true };
      const action = ContentSearchActions.loadFilterCategoriesFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('updatedSelectedFilters', () => {
    it('should update the selected filter keys', () => {
      const initialState: ContentSearchState = <any>{ selectedFilterKeys: [], filterCategories: [], searchResults: [{ id: 1 }], totalResultsCount: 2 };
      const action = ContentSearchActions.updatedSelectedFilters(['filter-a', 'filter-b']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedFilterKeys).toEqual(<any>['filter-a', 'filter-b']);
      expect(newState.searchResults).toEqual([]);
      expect(newState.totalResultsCount).toEqual(0);
    });
  });

  describe('loadFilterSubCategoriesSuccess', () => {
    it('should make a copy of the existing parent filter and add the loaded sub categories as children', () => {
      const childFilterForUpdate = <any>{ id: 'sub-category-filter-1', children: [] };
      const initialState: ContentSearchState = <any>{
        filterCategories: [
          { id: 'filter-a' },
          {
            id: 'filter-b',
            children: [childFilterForUpdate]
          },
          { id: 'filter-c' }
        ],
        selectedFilterKeys: ['filter-b', 'sub-category-filter-1']
      };
      const action = ContentSearchActions.loadFilterSubCategoriesSuccess(<any>{
        filters: [{ filerHeading: 'sub-category-filter-heading' }],
        parentFilterId: 'sub-category-filter-1'
      });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories[1].children[0].children).toEqual(<any>[
        { filerHeading: 'sub-category-filter-heading' }
      ]);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: ContentSearchState = <any>{
        filterCategories: [{ id: 'filter-a' }],
        selectedFilterKeys: ['filter-a'],
        isLoadingFilters: true
      };
      const action = ContentSearchActions.loadFilterSubCategoriesSuccess({ filters: [], parentFilterId: 'filter-a' });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('loadFilterSubCategoriesFailed', () => {
    it('should replace the filter categories list', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [] };
      const action = ContentSearchActions.loadFilterSubCategoriesFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories).not.toBe(initialState.filterCategories);
    });

    it('should update the filter loading flag as not loading', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], isLoadingFilters: true };
      const action = ContentSearchActions.loadFilterSubCategoriesFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toEqual(false);
    });
  });

  describe('updateFilterLoading', () => {
    it('should update the flag as loading', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], isLoadingFilters: false };
      const action = ContentSearchActions.updateFilterLoading(true);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toBeTruthy();
    });

    it('should update the flag as NOT loading', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], isLoadingFilters: false };
      const action = ContentSearchActions.updateFilterLoading(false);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isLoadingFilters).toBeFalsy();
    });
  });

  describe('loadFilterSearch', () => {
    it('should update the search flag as loading', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], isSearching: false };
      const action = ContentSearchActions.loadFilterSearch({ searchFilters: [], searchTerm: '' });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });

    it('should clear existing search results', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], searchResults: ['existing-result'] };
      const action = ContentSearchActions.loadFilterSearch({ searchFilters: [], searchTerm: '' });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).toEqual([]);
    });

    it('should reset previous searches paging information', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: [], totalResultsCount: 100, pageNumber: 20 };
      const action = ContentSearchActions.loadFilterSearch({ searchFilters: [], searchTerm: '' });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.totalResultsCount).toEqual(0);
      expect(newState.pageNumber).toEqual(1);
    });
  });

  describe('clearSearchResultsKeys', () => {
    it('should clear the search results keys', () => {
      const initialState: ContentSearchState = <any>{ selectedSearchResultsKeys: ['key1', 'key2'] };
      const action = ContentSearchActions.clearSearchResultsKeys();

      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
    })
  });
});
