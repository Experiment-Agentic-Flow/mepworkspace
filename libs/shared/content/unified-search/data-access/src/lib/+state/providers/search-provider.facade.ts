import { Injectable } from '@angular/core';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import * as SearchProviderQuery from './search-provider.selectors';
import * as SearchProviderActions from './search-provider.actions';
import { ContentSearchAdapter } from '../../models/content-search-adapter';
import { ContentSearchProvider } from '../../models/content-search-provider';
import { ScopedStore } from '../scope/scoped.store';
import { Guid } from 'guid-typescript';
import { SearchAdapterResolverService } from '../../service/search-adapter-resolver.service';

@Injectable()
export class SearchProviderFacade {
  searchProviders$ = this.store
    .select(SearchProviderQuery.getSearchProviders)
    .pipe(
      map((providers) =>
        providers.map(
          (p) =>
            <ContentSearchProvider>{ ...p, searchAdapter: this.searchAdapterResolverService.getSearchAdapter(p.id) }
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
    private searchAdapterResolverService: SearchAdapterResolverService
  ) {}

  addSearchProvider(providerName: string, providerKey: string, searchAdapter: ContentSearchAdapter): string {
    const providerId = Guid.create().toString();
    this.store.dispatch(
      SearchProviderActions.searchProviderAdded({
        provider: { id: providerId, name: providerName, key: providerKey, searchAdapter: searchAdapter },
      })
    );

    return providerId;
  }

  selectSearchProvider(providerId: string) {
    this.store.dispatch(SearchProviderActions.searchProviderSelected({ providerId }));
  }

  removeSearchProviders() {
    this.store.dispatch(SearchProviderActions.removeSearchProviders());
  }
}
