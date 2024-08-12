import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class ItemManagerStateService extends StateService {
  alive = true;
  userId$: Observable<string>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  companySettings$: Observable<CompanySettings>;
  importFavourites$: Observable<boolean>;
  improveFavoritesFeatureEnabled$: Observable<boolean>;
  assembliesContentProviders$: Observable<ContentProvider[]>;
  customerId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  hvacFeatureEnabled$: Observable<boolean>;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private contentProviderFactory: ContentProviderFactory,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private customerFacade: CustomerFacade,
    private contentViewTypeService: ContentViewTypeService
  ) {
    super();
    const featureFlagData$ = this.featureFlagsApi.featureFlagData$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.companySettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.importFavourites$ = featureFlagData$.pipe(map((data) => data.TruEst_ImportFavourites));
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.improveFavoritesFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
    this.hvacFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
    this.customerId$ = this.customerFacade.customer$.pipe(map((data) => data.accountId));
    this.contentViewType$ = this.contentViewTypeService.viewType$;
  }

  clearSelectedEstimate() {
    this.estimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
