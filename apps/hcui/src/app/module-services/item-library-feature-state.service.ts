import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { StateService } from '@hcworkspace/shared/estimating/content/item-library/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerSearchConfigFactory } from '../services/factories/trimble-content-explorer-search-config.factory';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  isUkLicenseFlag$: Observable<boolean>;
  searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private trimbleContentExplorerSearchConfigFactory: TrimbleContentExplorerSearchConfigFactory
  ) {
    super();

    this.isUkLicenseFlag$ = this.featureFlagsApi.isUkLicenseFlag$;
    this.searchProviderConfigs$ = this.trimbleContentExplorerSearchConfigFactory.getSearchConfigs();
  }
}
