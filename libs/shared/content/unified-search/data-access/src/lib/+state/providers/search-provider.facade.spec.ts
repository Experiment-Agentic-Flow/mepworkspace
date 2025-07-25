import { TestBed } from '@angular/core/testing';
import { SearchProviderFacade } from './search-provider.facade';
import * as SearchProviderActions from './search-provider.actions';
import * as SearchProviderQuery from './search-provider.selectors';
import { of, EMPTY } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MockService } from 'ng-mocks';
import { ScopedStore } from '../scope/scoped.store';
import { SearchAdapterRegistryService } from '../../service/search-adapter-registry.service';
import { ContentSearchAdapter } from '../../models/content-search-adapter';

describe('SearchProviderFacade', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const scopedStoreStub = MockService(ScopedStore, { select: () => EMPTY });
    const searchAdapterRegistryService = MockService(SearchAdapterRegistryService);
    TestBed.configureTestingModule({
      providers: [
        SearchProviderFacade,
        { provide: ScopedStore, useFactory: () => scopedStoreStub },
        { provide: SearchAdapterRegistryService, useFactory: () => searchAdapterRegistryService },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchProviderFacade);
    expect(subject).toBeTruthy();
  });

  describe('searchProviders$', () => {
    it('should emit a list of the providers that have been added that includes the search adapter', () => {
      let providerId = '';
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchProviderQuery.getSearchProviders) {
            return of([{ id: providerId, name: 'search-provider-name', key: 'search-provider-key' }]).pipe(
              tap((providers) => (providers[0].id = providerId))
            );
          } else {
            return EMPTY;
          }
        });


      const searchAdapterRegistryService = TestBed.inject(SearchAdapterRegistryService);
      searchAdapterRegistryService.getSearchAdapter = jest
        .fn()
        .mockName('getSearchAdapter')
        .mockImplementation((id: string) => {
          if (id === providerId) {
            return {} as ContentSearchAdapter;
          }
          return undefined;
        });

      const subject = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      providerId = subject.addSearchProvider('search-provider-name', 'search-provider-key', {} as ContentSearchAdapter);

      const emits = [];
      subject.searchProviders$.subscribe((result) => emits.push(result));

      expect(emits[0][0].name).toEqual('search-provider-name');
      expect(emits[0][0].key).toEqual('search-provider-key');
    });
  });

  describe('selectedSearchProvider$', () => {
    it('should emit the currently selected provider', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchProviderQuery.getSearchProviders) {
            return of([{ id: 'provider-id-1' }, { id: 'provider-id-2' }]);
          } else if (selector === SearchProviderQuery.getSelectedProvider) {
            return of('provider-id-1');
          } else {
            return EMPTY;
          }
        });
      const subject = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;

      const emits = [];
      subject.selectedSearchProvider$.subscribe((result) => emits.push(result));

      expect(emits[0].id).toEqual('provider-id-1');
    });
  });

  describe('selectedSearchProviderId$', () => {
    it('should emit the currently selected provider Id', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.select = jest
        .fn()
        .mockName('select')
        .mockImplementation((selector) => {
          if (selector === SearchProviderQuery.getSelectedProvider) {
            return of('provider-id-1');
          } else {
            return EMPTY;
          }
        });
      const subject = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;

      const emits = [];
      subject.selectedSearchProviderId$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual('provider-id-1');
    });
  });

  describe('addSearchProvider', () => {
     it('should register search adapter before dispatching action', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const searchAdapterRegistryService = TestBed.inject(SearchAdapterRegistryService);
      searchAdapterRegistryService.registerSearchAdapter = jest
        .fn()
        .mockName('registerSearchAdapter');
      const subject = TestBed.inject(SearchProviderFacade);

      const providerId = subject.addSearchProvider('provider-name', 'provider-key', {} as ContentSearchAdapter);

      expect(searchAdapterRegistryService.registerSearchAdapter).toHaveBeenCalledWith(
        providerId,
        {}
      );
    });

    it('should dispatch an action to add the registering provider', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(SearchProviderFacade);

      const providerId = subject.addSearchProvider('provider-name', 'provider-key', {} as ContentSearchAdapter);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchProviderActions.addSearchProvider(<any>{
          provider: { id: providerId, name: 'provider-name', key: 'provider-key' },
        })
      );
    });
  });

  describe('selectSearchProvider', () => {
    it('should dispatch an action to select the specified provider', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const subject = TestBed.inject(SearchProviderFacade);

      subject.selectSearchProvider('provider-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' })
      );
    });
  });

  describe('removeSearchProviders', () => {
     it('should remove all providers from search adapter registry', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');
      const searchAdapterRegistryService = TestBed.inject(SearchAdapterRegistryService);
      searchAdapterRegistryService.removeSearchAdapters = jest
        .fn()
        .mockName('removeSearchAdapters');

      const subject = TestBed.inject(SearchProviderFacade);
      subject.removeSearchProviders();

      expect(searchAdapterRegistryService.removeSearchAdapters).toHaveBeenCalled();
    });

    it('should dispatch an action to remove all providers', () => {
      const mockStore = TestBed.inject(ScopedStore);
      mockStore.dispatch = jest.fn().mockName('dispatch');

      const subject = TestBed.inject(SearchProviderFacade);
      subject.removeSearchProviders();

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchProviderActions.removeSearchProviders());
    });
  });
});
