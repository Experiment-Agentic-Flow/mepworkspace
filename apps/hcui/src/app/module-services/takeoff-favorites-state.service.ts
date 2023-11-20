import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoritesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffFavoritesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { FavoriteListsProvider } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest, forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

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
          ? forkJoin([
              this.favoriteListsSearchConfigFactory.getSearchConfig(
                this.mapToFavoriteListsProviders(selectedEstimate.industry)
              ),
            ])
          : of([this.favoritesProvider.contentSearchConfig])
      )
    );
  }

  private mapToFavoriteListsProviders(industry: string): FavoriteListsProvider {
    switch (industry) {
      case DiscriminatorIndustry.Electrical:
        return FavoriteListsProvider.Electrical;
      case DiscriminatorIndustry.Mechanical:
        return FavoriteListsProvider.Mechanical;
      case DiscriminatorIndustry.HVAC:
        return FavoriteListsProvider.HVAC;
      default:
        throw new Error(`Unable to map to favorite lists provider for the specified industry: ${industry}`);
    }
  }
}
