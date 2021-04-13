import { Injectable } from '@angular/core';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { contentSearchQuery } from '../+state/content-search.selectors';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from './content-search.actions';
import { Guid } from 'guid-typescript';
import { ContentSearchAdapter } from '../models/content-search-adapter';
import { ContentSearchProvider } from '../models/content-search-provider';

@Injectable({ providedIn: 'root' })
export class SearchProviderFacade {
  private searchAdapterMap = new Map<string, ContentSearchAdapter>();

  searchProviders$ = this.store.select(contentSearchQuery.getSearchProviders).pipe(
    map(providers => providers.map(p => <ContentSearchProvider>{ ...p, searchAdapter: this.searchAdapterMap.get(p.id) }))
  );

  selectedSearchProvider$ = this.store.select(contentSearchQuery.getSelectedProvider).pipe(
    withLatestFrom(this.searchProviders$),
    filter(([selectedId, _]) => !!selectedId),
    map(([selectedId, providers]) => providers.find(p => p.id === selectedId)),
  );

  selectedSearchProviderId$ = this.store.select(contentSearchQuery.getSelectedProvider);

  constructor(private store: Store<ContentSearchPartialState>) { }

  addSearchProvider(providerName: string, providerKey: string, searchAdapter: ContentSearchAdapter): string {
    const providerId = Guid.create().toString();
    this.searchAdapterMap.set(providerId, searchAdapter);
    this.store.dispatch(ContentSearchActions.addSearchProvider({ id: providerId, name: providerName, key: providerKey}));

    return providerId;
  }

  selectSearchProvider(providerId: string) {
    this.store.dispatch(ContentSearchActions.selectSearchProvider(providerId));
  }

  public removeSearchProviders(){
    this.searchAdapterMap.clear();
    this.store.dispatch(ContentSearchActions.removeSearchProviders())
  }
}
