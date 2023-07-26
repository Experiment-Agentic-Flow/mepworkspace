import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySettings, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/hcui/item-manager/feature';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { map, withLatestFrom } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { environment } from '../../environments/environment';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { ContentViewTypeService } from '../services/content-view-type.service';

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
  accessCraftTableEnabled$: Observable<boolean>;
  contentViewType$: Observable<ContentViewType>;
  hvacFeatureEnabled$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private contentProviderFactory: ContentProviderFactory,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private customerFacade: CustomerFacade,
    private assembliesHelper: AssembliesHelper,
    private contentViewTypeService: ContentViewTypeService
  ) {
    super();
    const featureFlagData$ = this.licenseFacade.featureFlagData$;
    this.favoriteItemsContentProviders$ = this.contentProviderFactory.favoriteItemsContentProviders$;
    this.companySettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.importFavourites$ = featureFlagData$.pipe(map((data) => data.TruEst_ImportFavourites));
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.improveFavoritesFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_ImproveFavorites));
    this.hvacFeatureEnabled$ = featureFlagData$.pipe(map((data) => data.TruEst_HVAC));
    this.assembliesContentProviders$ = this.contentProviderFactory.assembliesContentProviders$;
    this.customerId$ = this.customerFacade.selectedCustomer$.pipe(map((data) => data.accountId));
    const license$ = this.licenseFacade.license$;
    this.accessCraftTableEnabled$ = featureFlagData$.pipe(
      withLatestFrom(license$, this.applicationSettingsFacade.applicationSettings$),
      map(([featureData, license, applicationSettings]) => {
        return (
          featureData.TruEst_AccessCraftTable &&
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustriesConfig.regionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          )
        );
      })
    );
    this.contentViewType$ = this.contentViewTypeService.viewType$;
  }

  clearSelectedEstimate() {
    this.estimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
