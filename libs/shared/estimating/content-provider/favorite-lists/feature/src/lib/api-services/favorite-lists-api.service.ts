import { Injectable } from '@angular/core';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable } from 'rxjs';
import { FavoriteListsSearchConfigFactory } from '../search-config/favorite-lists-search-config.factory';

/**
 * `FavoriteListsApiService`
 * Implements the FavoriteListsApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the FavoriteListsApi. It is not intended to be used directly.
 * Consumers should instead inject the FavoriteListsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class FavoriteListsApiService implements FavoriteListsApi {

    constructor(
      private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory,
    ) { }
  
   getSearchConfig(region: Region, sourceFilters: string[] = []): Observable<ContentSearchProviderConfig>{
      return this.favoriteListsSearchConfigFactory.getSearchConfig(region, sourceFilters);
    }
  }
  