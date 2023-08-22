import { Injectable } from '@angular/core';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { combineLatest, forkJoin, Observable } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { DiscriminatorIndustry } from "@hcworkspace/data-models/estimate-models";
import { TopazComponentProvider } from "@hcworkspace/shared/estimating/content-provider/topaz-component/model";
import { LicenseFacade } from "@hcworkspace/shared/platform/mep-license/data-access";
import { ApplicationSettingsFacade } from "@hcworkspace/shared/application-settings/data-access";
import { ComponentSearchConfigFactory } from "@hcworkspace/shared/estimating/content-provider/topaz-component/feature";

@Injectable({
  providedIn: 'root',
})
export class SxSearchConfigFactory {
  private searchProviderConfigs$: Observable<ContentSearchProviderConfig[]>;
  constructor(
    private licenseFacade: LicenseFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private topazComponentSearchConfigFactory: ComponentSearchConfigFactory,
  ) {}

  getSearchConfigs() {
    this.searchProviderConfigs$ = combineLatest([
      this.appSettingsFacade.applicationSettings$.pipe(
         filter((companySettings) => !!companySettings),
         map((companySettings) => companySettings.industry)
      ),
      this.licenseFacade.isUkLicenseFlag$,
      this.licenseFacade.featureTopazDiscoveryUK$,
      this.licenseFacade.featureDevTopazDiscoveryNAMech$,
    ]).pipe(
      switchMap(([industry, isUKLicense , isTopazUKEnabled, isTopazDiscoveryNAMechEnabled]) => {
        const configs: Observable<ContentSearchProviderConfig>[] = [];

        if (isUKLicense) {
          if (isTopazUKEnabled) {
            if (industry === DiscriminatorIndustry.Electrical) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalUK));
            }
            if (industry === DiscriminatorIndustry.Mechanical) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalUK));
            }
          }
        } else {
          if (industry === DiscriminatorIndustry.Electrical) {
            configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.ElectricalNA));
          } else {
            if (isTopazDiscoveryNAMechEnabled) {
              configs.push(this.topazComponentSearchConfigFactory.getSearchConfig(TopazComponentProvider.MechanicalNA));
            }
          }
        }

        return forkJoin(configs);
      })
    );
    return this.searchProviderConfigs$;
  }
}
