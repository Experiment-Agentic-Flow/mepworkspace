import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { CompanySettings, ContentProvider, DiscriminatorIndustry, FeatureToggleData} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({
  providedIn: 'root'
})
export class ItemManagerStateService extends StateService {
  alive = true;
  userId$: Observable<string>;
  favoriteItemsContentProviders$: Observable<ContentProvider[]>;
  contentViewType$: Observable<ContentViewType>;
  featureFavoriteListMgmt$: Observable<boolean>;
  companySettings$: Observable<CompanySettings>;
  importFavourites$: Observable<boolean>;
  featureNewApplicationNavigation$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private contentProviderFactory: ContentProviderFactory,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private contentViewTypeService: ContentViewTypeService
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.contentViewType$ = contentViewTypeService.viewType$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.featureFavoriteListMgmt$ = this.licenseFacade.featureFavoriteListMgmt$;
    this.companySettings$ = this.applicationSettingsFacade.companySettings$;
    this.importFavourites$ = featureFlagData$.pipe(map((data) => data.TruEst_ImportFavourites));
    this.featureNewApplicationNavigation$ = this.licenseFacade.featureNewApplicationNavigation$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }

  clearSelectedEstimate(){
    this.estimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
