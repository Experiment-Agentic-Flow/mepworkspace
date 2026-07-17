import { SearchProviderState, searchProviderReducer, initialSearchProviderState } from './search-provider.reducer';
import * as SearchProviderActions from './search-provider.actions';
import * as SearchActions from '../search/search.actions';
import { ContentSearchAdapter } from '../../models/content-search-adapter';

describe('Search Provider Reducer', () => {
  it('should return initial state', () => {
    const action = {} as any;
    const newState = searchProviderReducer(undefined, action);

    expect(newState).toBe(initialSearchProviderState);
  });

  describe('addSearchProvider', () => {
    it('should update the providers list to be a new list that contains both the existing providers and the one being added', () => {
      const initialState: SearchProviderState = {
        ...initialSearchProviderState,
        searchProviders: [{ id: '1', name: 'provider 1', key: 'provider-1-key' }],
      };
      const payload = { id: '2', name: 'provider 2', key: 'provider-2-key' };
      const action = SearchProviderActions.addSearchProvider({ provider: payload });
      const newState: SearchProviderState = searchProviderReducer(initialState, action);

      expect(newState.searchProviders).not.toBe(initialState.searchProviders);
      expect(newState.searchProviders).toEqual([
        { id: '1', name: 'provider 1', key: 'provider-1-key' },
        { id: '2', name: 'provider 2', key: 'provider-2-key' },
      ]);
    });

    it('should NOT add a provider that was already added', () => {
      const initialState: SearchProviderState = {
        ...initialSearchProviderState,
        searchProviders: [{ id: '1', name: 'provider 1', key: 'provider-1-key' }],
      };
      const payload = { id: '1', name: 'provider 1', key: 'provider-1-key' };
      const action = SearchProviderActions.addSearchProvider({ provider: payload });
      const newState: SearchProviderState = searchProviderReducer(initialState, action);

      expect(newState.searchProviders).toEqual([{ id: '1', name: 'provider 1', key: 'provider-1-key' }]);
    });
  });

  describe('searchProviderSelected', () => {
    it('should update the selectedProviderId', () => {
      const initialState: SearchProviderState = {
        ...initialSearchProviderState,
        selectedProviderId: '',
      };
      const action = SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' });
      const newState: SearchProviderState = searchProviderReducer(initialState, action);

      expect(newState.selectedProviderId).toEqual('provider-id');
    });
  });
});
