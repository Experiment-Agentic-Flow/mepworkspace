import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, combineLatest } from 'rxjs';
import { AssembliesTakeoffSearchConfigFactory } from '../services/factories/assemblies-takeoff-search-config.factory';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, switchMap } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class TakeoffAssembliesFeatureStateService extends TakeoffAssembliesFeatureStateServiceInterface {
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  currency$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  librarySearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  favoritesSearchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  featureSaveEditedAssembly$: Observable<boolean>;
  customerWbsNodes$: Observable<WbsNode[]>;
  isFavoritesNewUXEnabled$: Observable<boolean>;
  recommendedProductsEnabled$: Observable<boolean>;

  constructor(
    private assembliesTakeoffSearchConfigFactory: AssembliesTakeoffSearchConfigFactory,
    private estimateFacade: HcuiEstimatesFacade,
    private libraryTakeoffSearchConfigFactory: LibraryTakeoffSearchConfigFactory,
    private contentProviderFactory: ContentProviderFactory,
    private licenseFacade: LicenseFacade,
    private wbsFacade: WbsFacade,
    private favoriteListsSearchConfigFactory: FavoriteListsSearchConfigFactory
  ) {
    super();
    this.searchProviderConfigs$ = this.assembliesTakeoffSearchConfigFactory.getSearchConfigs();
    this.currency$ = this.estimateFacade.currency$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.librarySearchProviderConfigs$ = this.libraryTakeoffSearchConfigFactory.getSearchConfigs();
    this.favoritesSearchProviderConfigs$ = combineLatest([
      this.licenseFacade.featureDevFavouritesNewUX$,
      this.estimateFacade.selectedEstimate$,
    ]).pipe(
      switchMap(([isFavouritesNewUX, selectedEstimate]) => {
        const searchConfigs = isFavouritesNewUX
          ? this.favoriteListsSearchConfigFactory
              .getSearchConfig(
                selectedEstimate.industry,
                Object.values(Catalog).filter(
                  (value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary
                )
              )
              .pipe(map((searchConfig) => [searchConfig]))
          : this.contentProviderFactory.takeoffAssemblyFavoritesContentProviders$.pipe(
              map((providers) => providers.map((provider) => provider.contentSearchConfig))
            );

        return searchConfigs;
      })
    );
    this.customerWbsNodes$ = this.wbsFacade.customerWbsNodes$;
    this.featureSaveEditedAssembly$ = this.licenseFacade.featureDevSaveEditedAssembly$;
    this.isFavoritesNewUXEnabled$ = this.licenseFacade.featureDevFavouritesNewUX$;
    this.recommendedProductsEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((flags) => flags.TruEst_DEV_RecommendedProducts));
  }
}
