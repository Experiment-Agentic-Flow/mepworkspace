import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoritesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TakeoffFavoritesFeatureStateService extends TakeoffFavoritesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  isFavoritesNewUXEnabled$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private hcuiEstimatesFacade: HcuiEstimatesFacade,
    private favoritesProvider: FavoritesContentProvider,
    private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory
  ) {
    super();
    this.isFavoritesNewUXEnabled$ = this.licenseFacade.featureDevFavouritesNewUX$;
    this.searchProviderConfigs$ = combineLatest([
      this.licenseFacade.featureDevFavouritesNewUX$,
      this.hcuiEstimatesFacade.selectedEstimate$,
    ]).pipe(
      switchMap(([featureDevFavouritesNewUX, selectedEstimate]) =>
        featureDevFavouritesNewUX
          ? this.favoriteListsSearchConfigFactory
              .getSearchConfig(selectedEstimate.industry)
              .pipe(map((config) => [config]))
          : of([this.favoritesProvider.contentSearchConfig])
      )
    );
  }
}
