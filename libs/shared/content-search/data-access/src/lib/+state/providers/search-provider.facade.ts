import { Injectable } from '@angular/core';
import { filter, map, tap, withLatestFrom } from 'rxjs/operators';
import { Guid } from 'guid-typescript';
import * as SearchProviderQuery from './search-provider.selectors';
import * as SearchProviderActions from './search-provider.actions';
import { ContentSearchAdapter } from '../../models/content-search-adapter';
import { ContentSearchProvider } from '../../models/content-search-provider';
import { ScopedStore } from '../scope/scoped.store';
import { SearchProviderState } from './search-provider.reducer';
import { of } from 'rxjs';
import { ContentSearchState } from '../content-search.reducer';

@Injectable()
export class SearchProviderFacade {
  private searchAdapterMap = new Map<string, ContentSearchAdapter>();

  searchProviders$ = this.store
    .select(SearchProviderQuery.getSearchProviders)
    .pipe(
      map((providers) =>
        providers.map((p) => <ContentSearchProvider>{ ...p, searchAdapter: this.searchAdapterMap.get(p.id) })
      )
    );

  selectedSearchProvider$ = this.store.select(SearchProviderQuery.getSelectedProvider).pipe(
    withLatestFrom(this.searchProviders$),
    filter(([selectedId, _]) => !!selectedId),
    map(([selectedId, providers]) => providers.find((p) => p.id === selectedId))
  );

  selectedSearchProviderId$ = this.store.select(SearchProviderQuery.getSelectedProvider);

  constructor(private store: ScopedStore) {}

  addSearchProvider(providerName: string, providerKey: string, searchAdapter: ContentSearchAdapter): string {
    const providerId = Guid.create().toString();
    this.searchAdapterMap.set(providerId, searchAdapter);
    this.store.dispatch(
      SearchProviderActions.searchProviderAdded({ provider: { id: providerId, name: providerName, key: providerKey } })
    );

    return providerId;
  }

  selectSearchProvider(providerId: string) {
    this.store.dispatch(SearchProviderActions.searchProviderSelected({ providerId }));
  }

  removeSearchProviders() {
    this.searchAdapterMap.clear();
    this.store.dispatch(SearchProviderActions.removeSearchProviders());
  }
}
