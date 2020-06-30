import { contentSearchQuery } from "./content-search.selectors";

describe('content search selectors', () => {

  describe('getIsSearching', () => {
    it('should return the search in progress flag ', () => {
      const storeState = {
        contentSearch: {
         isSearching: true
        }
      };
      const result = contentSearchQuery.getIsSearching(storeState);
      expect(result).toEqual(true)
    })
  });

  describe('getSearchTerm', () => {
    it('should return the current search term', () => {
      const storeState = {
        contentSearch: {
         searchTerm: 'search-term'
        }
      };
      const result = contentSearchQuery.getSearchTerm(storeState);
      expect(result).toEqual('search-term');
    })
  });

  describe('getSearchResults', () => {
    it('should return a list of search results', () => {
      const storeState = {
        contentSearch: {
         searchResults: ['search-result-1', 'search-result-2']
        }
      };
      const result = contentSearchQuery.getSearchResults(storeState);
      expect(result).toEqual(['search-result-1', 'search-result-2']);
    })
  });

  describe('getContentProviders', () => {
    it('should return a list of available content providers', () => {
      const storeState = {
        contentSearch: {
         contentProviders: [ { id: '1', name: 'provider-1' }, { id: '2', name: 'provider-2'}]
        }
      };
      const result = contentSearchQuery.getContentProviders(storeState);
      expect(result).toEqual([{ id: '1', name: 'provider-1' }, { id: '2', name: 'provider-2'}]);
    })
  });

  describe('getSelectedProvider', () => {
    it('should return the currently selected content provider id', () => {
      const storeState = {
        contentSearch: {
          selectedProviderId: 'providerid'
        }
      };
      const result = contentSearchQuery.getSelectedProvider(storeState);
      expect(result).toEqual('providerid');
    })
  });
});