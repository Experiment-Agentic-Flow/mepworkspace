import { Injectable } from '@angular/core';
import { FavoritesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffFavoritesFeatureStateService extends TakeoffFavoritesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(favoritesProvider: FavoritesContentProvider) {
    super();
    this.searchProviderConfigs$ = of([favoritesProvider.contentSearchConfig]);
  }
}
