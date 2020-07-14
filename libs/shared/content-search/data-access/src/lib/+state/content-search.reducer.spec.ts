import { ContentSearchState, contentSearchReducer, initialState as reducerInitialState } from "./content-search.reducer";
import * as ContentSearchActions from './content-search.actions';

describe('Content Search Reducer', () => {
  beforeEach(() => {
  });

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
  })

  describe('selectContentProvider', () => {
    it('should update the selectedProviderId', () => {
      const initialState: ContentSearchState = <any>{ selectedProviderId: '' };
      const action = ContentSearchActions.selectContentProvider('provider-id');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedProviderId).toEqual('provider-id');
    });
  })

  describe('loadSearchResultsSuccess', () => {
    it('should replace the existing search results with the new list of results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [{ id: 'search-a-result-1' }, { id: 'search-a-result-2' }] };
      const action = ContentSearchActions.loadSearchResultsSuccess([{ id: 'search-b-result-1' }, { id: 'search-b-result-2'}]);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual([{ id: 'search-b-result-1' }, { id: 'search-b-result-2'}]);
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
  })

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
      const action = ContentSearchActions.updateSearchTerm('search-term-2');
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });
  })

  describe('loadPagedSearchResults', () => {
    it('should flag the search as being in progress', () => {
      const initialState: ContentSearchState = <any>{ isSearching: false };
      const action = ContentSearchActions.loadPagedSearchResults({ pageNumber: 2, pageSize: 4 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });
  })

  describe('loadPagedSearchResultsSuccess', () => {
    it('should update the search results to include the first page of results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 1, pageSize: 3, data: [{ id: '1'},{ id: '2'},{ id: '3'}], totalCount: 9 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults[0].id).toEqual('1');
      expect(newState.searchResults[1].id).toEqual('2');
      expect(newState.searchResults[2].id).toEqual('3');
    });

    it('should update the search results to include a middle page of results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 2, pageSize: 3, data: [{ id: '4'},{ id: '5'},{ id: '6'}], totalCount: 9 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults[3].id).toEqual('4');
      expect(newState.searchResults[4].id).toEqual('5');
      expect(newState.searchResults[5].id).toEqual('6');
    });

    it('should update the search results to include the last page of results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 3, pageSize: 3, data: [{ id: '7'},{ id: '8'},{ id: '9'}], totalCount: 9 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults[6].id).toEqual('7');
      expect(newState.searchResults[7].id).toEqual('8');
      expect(newState.searchResults[8].id).toEqual('9');
    });

    it('should pad the search results with empty results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 2, pageSize: 2, data: [{ id: '3'}, { id: '4' }], totalCount: 5 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults[0].id).toBeNull();
      expect(newState.searchResults[1].id).toBeNull();
      expect(newState.searchResults[2].id).toBe('3');
      expect(newState.searchResults[3].id).toBe('4');
      expect(newState.searchResults[4].id).toBeNull();
      expect(newState.searchResults.length).toEqual(5);
    });

    it('should flag the search as no longer being in progress', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsSuccess({ pageNumber: 0, pageSize: 0, data: [], totalCount: 0 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });
  })

  describe('loadPagedSearchResultsFailed', () => {
    it('should flag the search as no longer being in progress', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [], isSearching: true };
      const action = ContentSearchActions.loadPagedSearchResultsFailed();
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeFalsy();
    });

    it('should clear the search results', () => {
      const initialState: ContentSearchState = <any>{ searchResults: [{ id: '1'}] };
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
    })
  })

  describe('searchItemsSelected', () => {
    it('should update the selected items', () => {
      const initialState: ContentSearchState = <any>{ isSearching: true };
      const action = ContentSearchActions.searchResultsSelected(['key-1', 'key-2']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.selectedSearchResultsKeys).toEqual(['key-1', 'key-2']);
    });
  });
});
