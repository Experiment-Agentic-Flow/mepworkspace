import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { CompanySettings, ContentProvider, DiscriminatorIndustry, FeatureToggleData} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Injectable({
  providedIn: 'root'
})
export class ItemManagerStateService extends StateService {
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  featureFavoriteListMgmt$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  companyIndustry$: Observable<DiscriminatorIndustry>;
  isSwissRegion$: Observable<boolean>;
  companySettings$: Observable<CompanySettings>;
  importFavourites$: Observable<boolean>;
  featureNewApplicationNavigation$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private contentProviderFactory: ContentProviderFactory,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.isEUContent$ = this.licenseFacade.isEUContent$;
    this.isSwissRegion$ = this.licenseFacade.isCHLicenseFlag$;
    this.companyIndustry$ = this.applicationSettingsFacade.companyIndustry$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.featureFavoriteListMgmt$ = this.licenseFacade.featureFavoriteListMgmt$;
    this.companySettings$ = this.applicationSettingsFacade.companySettings$;
    this.importFavourites$ = featureFlagData$.pipe(map((data) => data.TruEst_ImportFavourites));
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
  }

  clearSelectedEstimate(){
    this.estimatesFacade.clearSelectedEstimate();
  }
}
