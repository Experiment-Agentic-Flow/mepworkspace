import { Injectable } from '@angular/core';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as SearchProviderQuery from './search-provider.selectors';
import * as SearchProviderActions from './search-provider.actions';
import { ContentSearchProvider } from '../../models/content-search-provider';
import { ScopedStore } from '../scope/scoped.store';
import { Guid } from 'guid-typescript';
import { SearchAdapterRegistryService } from '../../service/search-adapter-registry.service';
import { ContentSearchAdapter } from '../../models/content-search-adapter';

@Injectable()
export class SearchProviderFacade {
  searchProviders$ = this.store
    .select(SearchProviderQuery.getSearchProviders)
    .pipe(
      map((providers) =>
        providers.map(
          (p) =>
            <ContentSearchProvider>{ ...p, searchAdapter: this.searchAdapterRegistryService.getSearchAdapter(p.id) }
        )
      )
    );

  selectedSearchProvider$ = this.store.select(SearchProviderQuery.getSelectedProvider).pipe(
    withLatestFrom(this.searchProviders$),
    filter(([selectedId, _]) => !!selectedId),
    map(([selectedId, providers]) => providers.find((p) => p.id === selectedId))
  );
  selectedSearchProviderId$ = this.store.select(SearchProviderQuery.getSelectedProvider);

  constructor(
    private store: ScopedStore,
    private searchAdapterRegistryService: SearchAdapterRegistryService
  ) {}

  addSearchProvider(providerName: string, providerKey: string, searchAdapter: ContentSearchAdapter): string {
    const providerId = Guid.create().toString();
    this.searchAdapterRegistryService.registerSearchAdapter(providerId, searchAdapter);
    this.store.dispatch(
      SearchProviderActions.addSearchProvider({
        provider: { id: providerId, name: providerName, key: providerKey },
      })
    );

    return providerId;
  }

  selectSearchProvider(providerId: string) {
    this.store.dispatch(SearchProviderActions.searchProviderSelected({ providerId }));
  }

  removeSearchProviders() {
    this.searchAdapterRegistryService.removeSearchAdapters();
    this.store.dispatch(SearchProviderActions.removeSearchProviders());
  }
}
