import {
  ContentSearchState,
  contentSearchReducer,
  initialState as reducerInitialState
} from './content-search.reducer';
import * as ContentSearchActions from './content-search.actions';

describe('Content Search Reducer', () => {
  beforeEach(() => {});

  it('should return initial state', () => {
    const action = {} as any;
    const newState = contentSearchReducer(undefined, action);

    expect(newState).toBe(reducerInitialState);
  });

  describe('addContentProvider', () => {
    it('should update the content providers list to be a new list that contains both the existing content providers and the one being added', () => {
      const initialState: ContentSearchState = <any>{ contentProviders: [{ id: '1', name: 'provider 1' }] };
      const payload = { id: '2', name: 'provider 2' };
      const action = ContentSearchActions.addContentProvider(payload);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.contentProviders).not.toBe(initialState.contentProviders);
      expect(newState.contentProviders).toEqual([{ id: '1', name: 'provider 1' }, { id: '2', name: 'provider 2' }]);
    });
  });

  describe('selectContentProvider', () => {
    it('should update the selectedProviderId', () => {
      const initialState: ContentSearchState = <any>{ selectedProviderId: '' };
      const action = ContentSearchActions.selectContentProvider('provider-id');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedProviderId).toEqual('provider-id');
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
      const initialState: ContentSearchState = <any>{ searchTerm: 'search-term-1' };
      const action = ContentSearchActions.updateSearchTerm('search-term-2');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchTerm).not.toBe(initialState.searchTerm);
      expect(newState.searchTerm).toEqual('search-term-2');
    });

    it('should flag the search as being in progress', () => {
      const initialState: ContentSearchState = <any>{ isSearching: false };
      const action = ContentSearchActions.updateSearchTerm('search-term');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });

    it('should clear any selected search results', () => {
      const initialState: ContentSearchState = <any>{ selectedSearchResultsKeys: ['1'] };
      const action = ContentSearchActions.updateSearchTerm('search-term');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual([]);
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

  describe('searchResultsSelected', () => {
    it('should update the selected seacrh results', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.searchResultsSelected(['key-1', 'key-2']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual(['key-1', 'key-2']);
    });
  });

  describe('loadFilterCategories', () => {
    it('should clear any existing filter categories', () => {
      const initialState: ContentSearchState = <any>{ filterCategories: ['1'] };
      const action = ContentSearchActions.loadFilterCategories();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories).toEqual([]);
    });
  });

  describe('loadFilterCategoriesSuccess', () => {
    it('should update the filter categories', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [] };
      const action = ContentSearchActions.loadFilterCategoriesSuccess(<any>['1']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.filterCategories).toEqual(<any>['1']);
    });
  });

  describe('loadFilterCategoriesFailed', () => {
    it('should leave state unaffected', () => {
      const initialState: ContentSearchState = <any>{ searchResults: ['1'] };
      const action = ContentSearchActions.loadFilterCategoriesFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState).toEqual(initialState);
    });
  });

  describe('filterCategorySelected', () => {
    it('should update the selected filter categories', () => {
      const initialState: ContentSearchState = <any>{ selectedFilterCategories: [] };
      const action = ContentSearchActions.filterCategorySelected(<any>{
        filterKey: 'filter-key',
        filterHeading: 'filter-heading',
        filterValue: 'filter-value'
      });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedFilterCategories).toEqual(<any>[
        { filterKey: 'filter-key', filterHeading: 'filter-heading', filterValue: 'filter-value' }
      ]);
    });
  });
});
