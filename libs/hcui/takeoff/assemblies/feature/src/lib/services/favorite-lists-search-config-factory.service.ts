import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable } from 'rxjs';
import { FavoriteListsApi } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/api';
import { map, switchMap } from 'rxjs/operators';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class FavoriteListsSearchConfigFactoryService {
  favoritesSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private estimatesApi: EstimatesApi,
    private favoriteListsApi: FavoriteListsApi
    
  ) {
    this.favoritesSearchProviderConfigs$ = this.estimatesApi.selectedEstimate$.pipe(
      switchMap((selectedEstimate) => {
        return this.favoriteListsApi
          .getSearchConfig(
            selectedEstimate.region,
            Object.values(Catalog).filter((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
          )
          .pipe(map((searchConfig) => [searchConfig]));
      })
    );
  }
}

  