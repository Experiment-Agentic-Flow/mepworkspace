import { Injectable } from '@angular/core';
import { filter, map, withLatestFrom } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { contentSearchQuery } from '../+state/content-search.selectors';
import { ContentSearchPartialState } from '../+state/content-search.reducer';
import * as ContentSearchActions from './content-search.actions';
import { Guid } from 'guid-typescript';
import { ContentSearchProvider } from '../models/content-search-provider';
import { ContentProvider } from '../models/content-provider';

@Injectable({ providedIn: 'root' })
export class ContentProviderFacade {
  private searchProviderMap = new Map<string, ContentSearchProvider>();

  contentProviders$ = this.store.select(contentSearchQuery.getContentProviders).pipe(
    map(providers => providers.map(p => <ContentProvider>{ ...p, searchProvider: this.searchProviderMap.get(p.id) }))
  );

  selectedContentProvider$ = this.store.select(contentSearchQuery.getSelectedProvider).pipe(
    withLatestFrom(this.contentProviders$),
    filter(([selectedId, _]) => !!selectedId),
    map(([selectedId, providers]) => providers.find(p => p.id === selectedId)),
  );

  constructor(private store: Store<ContentSearchPartialState>) { }

  addContentProvider(providerName: string, searchProvider: ContentSearchProvider, translationKey: string): string {
    const providerId = Guid.create().toString();

    this.searchProviderMap.set(providerId, searchProvider);

    this.store.dispatch(ContentSearchActions.addContentProvider({ id: providerId, name: providerName, translationKey }));

    return providerId;
  }

  selectContentProvider(providerId: string) {
    this.store.dispatch(ContentSearchActions.selectContentProvider(providerId));
  }

  public removeContentProviders(){
    this.searchProviderMap.clear();
    this.store.dispatch(ContentSearchActions.removeContentProviders())
  }
}
