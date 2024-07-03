import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  featureMigrateLegacyItems$: Observable<boolean>;
  featureTopazUserPricing$: Observable<boolean>;
  isUkLicenseFlag$: Observable<boolean>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(private licenseFacade: LicenseFacade, private trimbleContentExplorerSearchConfigFactory: TrimbleContentExplorerSearchConfigFactory) {
    super();

    this.featureMigrateLegacyItems$ = this.licenseFacade.featureMigrateLegacyItems$;
    this.featureTopazUserPricing$ = this.licenseFacade.featureTopazUserPricing$;
    this.isUkLicenseFlag$ = this.licenseFacade.isUkLicenseFlag$;
    this.searchProviderConfigs$ = this.trimbleContentExplorerSearchConfigFactory.getSearchConfigs();
  }
}
