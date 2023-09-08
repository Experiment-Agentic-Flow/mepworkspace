import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { TopazComponentProvider } from "@hcworkspace/shared/estimating/content-provider/topaz-component/model";
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SxSearchConfigFactoryAdapter } from './adapters/sxui-search-config.adapter';

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  constructor(
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private sxuiSearchConfigAdapter: SxSearchConfigFactoryAdapter
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(
         filter((companySettings) => !!companySettings),
         map((companySettings) => companySettings.selectedIndustries)
      ),
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
    ]).pipe(
      switchMap(([industry, isUKLicense , isTopazUKEnabled]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];
        const isElectricalSelected = industry.includes(DiscriminatorIndustry.Electrical)
        const isMechanicalSelected = industry.includes(DiscriminatorIndustry.Mechanical)

        if (isUKLicense) {
          if (isTopazUKEnabled) {
            if (isElectricalSelected) {
              configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalUK));
            }
            if (isMechanicalSelected) {
              configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalUK));
            }
          }
        } else {
          if (isElectricalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.ElectricalNA));
          }
          if (isMechanicalSelected) {
            configs.push(this.sxuiSearchConfigAdapter.getSearchConfig(TopazComponentProvider.MechanicalNA));
          }
        }

        setTimeout(() => console.log(configs), 1000)
        return forkJoin(configs);
      })
    );
    return this.searchProviderConfigs$;
  }
}
