import { ContentSearchState } from '../content-search.reducer';
import { initialSearchProviderState } from './search-provider.reducer';
import * as SearchProviderQuery from './search-provider.selectors';

describe('search provider selectors', () => {
  let storeState: { contentSearch: Partial<ContentSearchState> };

  beforeEach(() => {
    storeState = {
      contentSearch: {
        providers: {
          ...initialSearchProviderState,
        },
      },
    };
  });

  describe('getSearchProviders', () => {
    it('should return a list of available providers', () => {
      storeState.contentSearch.providers.searchProviders = [
        { id: '1', name: 'provider-1', key: 'provider-1-key' },
        { id: '2', name: 'provider-2', key: 'provider-2-key' },
      ];
      const result = SearchProviderQuery.getSearchProviders(storeState);
      expect(result).toEqual([
        { id: '1', name: 'provider-1', key: 'provider-1-key' },
        { id: '2', name: 'provider-2', key: 'provider-2-key' },
      ]);
    });
  });

  describe('getSelectedProvider', () => {
    it('should return the currently selected provider id', () => {
      storeState.contentSearch.providers.selectedProviderId = 'providerid';
      const result = SearchProviderQuery.getSelectedProvider(storeState);
      expect(result).toEqual('providerid');
    });
  });
});
