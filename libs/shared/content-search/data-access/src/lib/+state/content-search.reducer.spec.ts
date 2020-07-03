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
      const initialState: ContentSearchState = <any>{ searchResults: ['search-a-result-1', 'search-a-result-2'] };
      const action = ContentSearchActions.loadSearchResultsSuccess(['search-b-result-1', 'search-b-result-2']);
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.searchResults).not.toBe(initialState.searchResults);
      expect(newState.searchResults).toEqual(['search-b-result-1', 'search-b-result-2']);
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

  describe('gotoPage', () => {
    it('should update the page number and size in state', () => {
      const initialState: ContentSearchState = <any>{ searchTerm: 'search-term-1' };
      const action = ContentSearchActions.gotoPage({ pageNumber: 2, pageSize: 4 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.pageNumber).not.toEqual(initialState.pageNumber);
      expect(newState.pageNumber).toEqual(2);

      expect(newState.pageSize).not.toEqual(initialState.pageSize);
      expect(newState.pageSize).toEqual(4);
    });

    it('should flag the search as being in progress', () => {
      const initialState: ContentSearchState = <any>{ isSearching: false };
      const action = ContentSearchActions.gotoPage({ pageNumber: 2, pageSize: 4 });
      const newState: ContentSearchState = contentSearchReducer(initialState, action);

      expect(newState.isSearching).toBeTruthy();
    });
  })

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
  })
});
