import { Injectable } from '@angular/core';
import { RecommendedItemsContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TakeoffRecommendedFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/recommended/feature';

@Injectable({ providedIn: 'root' })
export class TakeoffRecommendedFeatureStateService extends TakeoffRecommendedFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  isFavoritesNewUXEnabled$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private recommendedItems: RecommendedItemsContentProvider,
  ) {
    super();
    this.isFavoritesNewUXEnabled$ = this.licenseFacade.featureDevFavouritesNewUX$;
    this.searchProviderConfigs$ = of([this.recommendedItems.contentSearchConfig]);    
  }
}