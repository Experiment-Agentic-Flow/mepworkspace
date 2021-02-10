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
export class ContentProviderFacade {
  private searchAdapterMap = new Map<string, ContentSearchAdapter>();

  contentProviders$ = this.store.select(contentSearchQuery.getContentProviders).pipe(
    map(providers => providers.map(p => <ContentSearchProvider>{ ...p, searchAdapter: this.searchAdapterMap.get(p.id) }))
  );

  selectedContentProvider$ = this.store.select(contentSearchQuery.getSelectedProvider).pipe(
    withLatestFrom(this.contentProviders$),
    filter(([selectedId, _]) => !!selectedId),
    map(([selectedId, providers]) => providers.find(p => p.id === selectedId)),
  );

  selectedContentProviderId$ = this.store.select(contentSearchQuery.getSelectedProvider);

  constructor(private store: Store<ContentSearchPartialState>) { }

  addContentProvider(providerName: string, providerKey: string, searchAdapter: ContentSearchAdapter): string {
    const providerId = Guid.create().toString();
    this.searchAdapterMap.set(providerId, searchAdapter);
    this.store.dispatch(ContentSearchActions.addContentProvider({ id: providerId, name: providerName, key: providerKey}));

    return providerId;
  }

  selectContentProvider(providerId: string) {
    this.store.dispatch(ContentSearchActions.selectContentProvider(providerId));
  }

  public removeContentProviders(){
    this.searchAdapterMap.clear();
    this.store.dispatch(ContentSearchActions.removeContentProviders())
  }
}
