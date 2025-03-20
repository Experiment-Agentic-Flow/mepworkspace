import { Injectable } from '@angular/core';

import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { forkJoin, Observable } from 'rxjs';
import { switchMap, take } from 'rxjs/operators';
import { TrimbleLibraryApi } from '@hcworkspace/shared/estimating/content-provider/trimble-library/api';

@Injectable({
  providedIn: 'root',
})
export class AssembliesSearchConfigFactoryService {
    contentSearchProvidersConfig$: Observable<ContentSearchProviderConfig[]>;

    constructor(
      private featureFlagsApi: FeatureFlagsApi,
      private trimbleLibraryApi: TrimbleLibraryApi,
      private applicationSettingsApi: ApplicationSettingsApi
    ) {
      this.contentSearchProvidersConfig$ = this.getSearchConfigs();
    }
  
    getSearchConfigs() {
      return this.featureFlagsApi.isUkLicenseFlag$.pipe(
        take(1),
        switchMap((isUKLicense) => {
          const configs$: Observable<ContentSearchProviderConfig>[] = [];
  
          const factory = this.trimbleLibraryApi;
  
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
  