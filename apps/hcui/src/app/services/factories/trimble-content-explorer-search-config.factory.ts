import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ComponentSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/topaz-component/feature';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, forkJoin } from 'rxjs';
import { switchMap, shareReplay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]> | undefined;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory
  ) {}

  getSearchConfigs(): Observable<ContentSearchProviderConfig[]> {
    if (!this.searchProviderConfigs$) {
      this.searchProviderConfigs$ = this.featureFlagsApi.isUkLicenseFlag$.pipe(
        switchMap((isUKLicense) => {
          const configs: Observable<ContentSearchProviderConfig>[] = [];
          if (isUKLicense) {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.UK,
                LaborUnits.TrimbleLabor
              )
            );
          } else {
            configs.push(
              this.topazComponentSearchConfigFactory.getSearchConfig(
                TopazComponentProvider.NA,
                LaborUnits.TrimbleLabor
              )
            );
          }
          return forkJoin(configs);
        }),
        shareReplay(1)
      );
    }

    return this.searchProviderConfigs$;
  }
}
