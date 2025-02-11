import { Injectable } from '@angular/core';
import { TrimbleLibrarySearchConfigFactory } from '../search-config/trimble-library-search-config.factory';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { forkJoin, Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { AssembliesSearchConfigFactoryApi } from '@hcworkspace/shared/estimating/content-provider/trimble-library/api';

/**
 * `LicenseApiService`
 * Implements the LicenseApi interface that provides access to license related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the LicenseApi. It is not intended to be used directly.
 * Consumers should instead inject the LicenseApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class AssembliesSearchConfigFactoryService implements AssembliesSearchConfigFactoryApi {
    contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;

    constructor(
      private featureFlagsApi: FeatureFlagsApi,
      private trimbleLibrarySearchConfigFactory: TrimbleLibrarySearchConfigFactory,
      private applicationSettingsApi: ApplicationSettingsApi
    ) {
      this.contentSearchProvidersConfig$ = this.getSearchConfigs();
    }
  
    getSearchConfigs() {
      return this.featureFlagsApi.isUkLicenseFlag$.pipe(
        take(1),
        switchMap((isUKLicense) => {
          const configs$: Observable<ContentSearchProviderConfig>[] = [];
  
          const factory = this.trimbleLibrarySearchConfigFactory;
  
          configs$.push(
            factory.getSearchConfig(
              isUKLicense ? TopazComponentProvider.UK : TopazComponentProvider.NA,
              LaborUnits.TrimbleLabor,
              this.applicationSettingsApi.region()
            )
          );
          return forkJoin(configs$);
        })
      );   
    }
  }
  