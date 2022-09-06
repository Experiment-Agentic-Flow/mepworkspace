import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({
  providedIn: 'root',
})
export class ItemManagerStateService extends StateService {
  alive = true;
  userId$: Observable<string>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  companySettings$: Observable<CompanySettings>;
  importFavourites$: Observable<boolean>;
  priceAndLaborUnitFeatureEnabled$: Observable<boolean>;
  improveFavoritesFeatureEnabled$: Observable<boolean>;
  assembliesContentProviders$: Observable<ContentProvider[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private contentProviderFactory: ContentProviderFactory,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.companySettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.importFavourites$ = featureFlagData$.pipe(map((data) => data.TruEst_ImportFavourites));
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.priceAndLaborUnitFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_DEV_PriceLabourUnit));
    this.improveFavoritesFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
  }

  clearSelectedEstimate() {
    this.estimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
