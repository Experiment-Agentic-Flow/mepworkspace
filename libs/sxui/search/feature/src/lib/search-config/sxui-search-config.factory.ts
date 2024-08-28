import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { TopazComponentProvider } from '@hcworkspace/shared/estimating/content-provider/topaz-component/model';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SxSearchConfigFactoryAdapter } from './adapters/sxui-search-config.adapter';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private appSettingsFacade: ApplicationSettingsFacade,
    private sxuiSearchConfigAdapter: SxSearchConfigFactoryAdapter
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(
        filter((companySettings) => !!companySettings),
        map((companySettings) => companySettings.selectedIndustries)
      ),
      this.featureFlagsApi.isUkLicenseFlag$,
    ]).pipe(
      switchMap(([industry, isUKLicense]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const isElectricalSelected = industry.includes(DiscriminatorIndustry.Electrical);
        const isMechanicalSelected = industry.includes(DiscriminatorIndustry.Mechanical);

        if (isUKLicense) {
          if (isElectricalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalUK));
          }
          if (isMechanicalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalUK));
          }
        } else {
          if (isElectricalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalNA));
          }
          if (isMechanicalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalNA));
          }
        }
        return forkJoin(configs);
      })
    );
    return this.searchProviderConfigs$;
  }
}
