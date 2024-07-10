import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TakeoffFavoritesFeatureStateService extends TakeoffFavoritesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private hcuiEstimatesFacade: HcuiEstimatesFacade,
    private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory
  ) {
    super();
    this.searchProviderConfigs$ = this.hcuiEstimatesFacade.selectedEstimateRegion$.pipe(
      switchMap((selectedEstimateRegion) =>
        this.favoriteListsSearchConfigFactory.getSearchConfig(selectedEstimateRegion).pipe(map((config) => [config]))
      )
    );
  }
}
