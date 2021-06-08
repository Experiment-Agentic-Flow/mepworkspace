import { TestBed } from '@angular/core/testing';
import { SearchProviderFacade } from './search-provider.facade';
import { provideMockStore } from '@ngrx/store/testing';
import * as SearchProviderActions from './search-provider.actions';
import * as SearchProviderQuery from './search-provider.selectors';
import { Store } from '@ngrx/store';
import { of, EMPTY } from 'rxjs';
import { tap } from 'rxjs/operators';

describe('SearchProviderFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SearchProviderFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchProviderFacade);
    expect(subject).toBeTruthy();
  });

  describe('searchProviders$', () => {
    it('should emit a list of the providers that have been added that includes the search adapter', () => {
      let providerId = '';
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake((selector) => {
        if (selector === SearchProviderQuery.getSearchProviders) {
          return of([{ id: providerId, name: 'search-provider-name', key: 'search-provider-key' }]).pipe(
            tap((providers) => (providers[0].id = providerId))
          );
        } else {
          return EMPTY;
        }
      });

      const subject = TestBed.inject(SearchProviderFacade) as SearchProviderFacade;
      providerId = subject.addSearchProvider('search-provider-name', 'search-provider-key', <any>{});

      const emits = [];
      subject.searchProviders$.subscribe((result) => emits.push(result));

      expect(emits[0][0].name).toEqual('search-provider-name');
      expect(emits[0][0].key).toEqual('search-provider-key');
      expect(emits[0][0].searchAdapter).toEqual({});
    });
  });

  describe('selectedSearchProvider$', () => {
    it('should emit the currently selected provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake((selector) => {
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
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake((selector) => {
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
    xit('should dispatch an action to add the registering provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <SearchProviderFacade>TestBed.inject(SearchProviderFacade);

      const providerId = subject.addSearchProvider('provider-name', 'provider-key', <any>{});

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchProviderActions.searchProviderAdded(<any>{ id: providerId, name: 'provider-name', key: 'provider-key' })
      );
    });
  });

  describe('selectSearchProvider', () => {
    it('should dispatch an action to select the specified provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <SearchProviderFacade>TestBed.inject(SearchProviderFacade);

      subject.selectSearchProvider('provider-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        SearchProviderActions.searchProviderSelected({ providerId: 'provider-id' })
      );
    });
  });

  describe('removeSearchProviders', () => {
    it('should dispatch an action to remove all providers', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const subject = <SearchProviderFacade>TestBed.inject(SearchProviderFacade);
      subject.removeSearchProviders();

      expect(mockStore.dispatch).toHaveBeenCalledWith(SearchProviderActions.removeSearchProviders());
    });
  });
});
