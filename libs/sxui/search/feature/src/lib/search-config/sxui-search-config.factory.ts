import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { forkJoin, Observable, switchMap } from 'rxjs';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { SxSearchConfigFactoryAdapter } from './adapters/sxui-search-config.adapter';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private sxuiSearchConfigAdapter: SxSearchConfigFactoryAdapter
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = this.featureFlagsApi.isUkLicenseFlag$.pipe(
      switchMap((isUKLicense) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];

        if (isUKLicense) {
          configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalUK));
          configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalUK));
        } else {
          configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalNA));
          configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalNA));
        }
        return forkJoin(configs);
      })
    );
    return this.searchProviderConfigs$;
  }
}
