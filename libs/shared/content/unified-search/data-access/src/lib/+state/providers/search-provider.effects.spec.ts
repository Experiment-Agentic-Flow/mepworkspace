import { ReplaySubject } from 'rxjs';
import { SearchAdapterResolverService } from '../../service/search-adapter-resolver.service';
import { MockService } from 'ng-mocks';
import { SearchProviderEffects } from './search-provider.effects';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import * as SearchProviderActions from './search-provider.actions';
import { ContentSearchAdapter } from '../../models/content-search-adapter';

describe('SearchProviderEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    jest.clearAllMocks();
    actions$ = new ReplaySubject(1);
    const searchAdapterResolverService = MockService(SearchAdapterResolverService);

    TestBed.configureTestingModule({
      providers: [
        SearchProviderEffects,
        provideMockActions(() => actions$),
        { provide: SearchAdapterResolverService, useFactory: () => searchAdapterResolverService },
      ],
    });
  });

  describe('addSearchProvider$', () => {
    it('should register the content search adapter and return searchProviderAdded action', () => {
      const subject = TestBed.inject(SearchProviderEffects);
      const searchAdapterResolverService = TestBed.inject(SearchAdapterResolverService);
      jest.spyOn(searchAdapterResolverService, 'registerSearchAdapter');

      // Arrange
      const emits = [];
      subject.addSearchProvider$.subscribe((result) => emits.push(result));
      const searchProvider = {
        id: 'providerId',
        name: 'provider-name',
        key: 'provider-key',
        searchAdapter: {} as ContentSearchAdapter,
      };

      // Act
      actions$.next(
        SearchProviderActions.addSearchProvider({
          provider: searchProvider,
        })
      );

      // Assert
      expect(emits[0]).toEqual(
        SearchProviderActions.searchProviderAdded({
          provider: { id: searchProvider.id, name: searchProvider.name, key: searchProvider.key },
        })
      );
      expect(searchAdapterResolverService.registerSearchAdapter).toHaveBeenCalledWith(
        searchProvider.id,
        searchProvider.searchAdapter
      );
    });
  });

  describe('removeSearchProviders$', () => {
    it('should remove the content search adapters and return no action', () => {
      const subject = TestBed.inject(SearchProviderEffects);
      const searchAdapterResolverService = TestBed.inject(SearchAdapterResolverService);
      jest.spyOn(searchAdapterResolverService, 'removeSearchAdapters');

      // Arrange
      const emits = [];
      subject.removeSearchProviders$.subscribe((result) => emits.push(result));

      // Act
      actions$.next(SearchProviderActions.removeSearchProviders());

      // Assert
      expect(emits[0]).toEqual({ type: 'NO_ACTION' });
      expect(searchAdapterResolverService.removeSearchAdapters).toHaveBeenCalled();
    });
  });
});
