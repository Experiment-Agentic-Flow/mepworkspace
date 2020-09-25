import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { map, filter } from 'rxjs/operators';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TopazCaElectricalProviderConfig, TopazUsElectricalProviderConfig } from '@hcworkspace/shared/content-providers/topaz/feature';
import { Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig,
    private topazUsEleProviderConfig: TopazUsElectricalProviderConfig,
    private topazCaEleProviderConfig: TopazCaElectricalProviderConfig
  ) { }

  contentProvider$: Observable<ContentProviderConfig> = combineLatest([
    this.licenseFacade.isUkLicenseFlag$,
    this.licenseFacade.isCHLicenseFlag$,
    this.estimatesFacade.selectedEstimates$.pipe(filter(estimate => !!estimate)),
    this.appSettingsFacade.companySettings$.pipe(map(x => x.region))
  ]).pipe(
    map(([isUKLicense, isCHLicense, selectedEstimate, region]) => {
      console.dir(selectedEstimate);
      if (isUKLicense) {
        return this.luckinsProviderConfig;
      } else if (isCHLicense) {
        return this.luckinsIghProviderConfig;
      } else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
        if (region === Discriminator.CA) {
          return this.topazCaEleProviderConfig;
        } else if (region === Discriminator.US) {
          return this.topazUsEleProviderConfig;
        }
      }
      return this.mockContentProviderConfig;
    })
  );
}
