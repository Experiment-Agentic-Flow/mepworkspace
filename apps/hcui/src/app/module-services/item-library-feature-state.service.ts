import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/item-library/feature';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  featureMigrateLegacyItems$: Observable<boolean>;
  featureTopazUserPricing$: Observable<boolean>;
  isUkLicenseFlag$: Observable<boolean>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor( private featureFlagsApi: FeatureFlagsApi, private trimbleContentExplorerSearchConfigFactory: TrimbleContentExplorerSearchConfigFactory) {
    super();

    this.featureMigrateLegacyItems$ = this.featureFlagsApi.featureMigrateLegacyItems$;
    this.featureTopazUserPricing$ = this.featureFlagsApi.featureTopazUserPricing$;
    this.isUkLicenseFlag$ = this.featureFlagsApi.isUkLicenseFlag$;
    this.searchProviderConfigs$ = this.trimbleContentExplorerSearchConfigFactory.getSearchConfigs();
  }
}
