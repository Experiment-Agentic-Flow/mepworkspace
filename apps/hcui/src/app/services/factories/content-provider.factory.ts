import { LicenseFacade } from '@hcworkspace/persist';
import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { take, map, filter } from 'rxjs/operators';
import { ContentProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { Injectable } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { TopazElectricalProviderConfig } from '@hcworkspace/shared/content-providers/topaz/feature';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class ContentProviderFactory {
  constructor(
    private licenseFacade: LicenseFacade,
    private estimatesFacade: EstimatesFacade,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig,
    private topazProviderConfig: TopazElectricalProviderConfig
  ) {}

  contentProvider$: Observable<ContentProviderConfig> = combineLatest([
    this.licenseFacade.isUkLicenseFlag$,
    this.licenseFacade.isCHLicenseFlag$,
    this.estimatesFacade.selectedEstimates$.pipe(filter(estimate => !!estimate))
  ]).pipe(
    map(([isUKLicense, isCHLicense, selectedEstimate]) => {
      console.dir(selectedEstimate);
      if (isUKLicense) {
        return this.luckinsProviderConfig;
      } else if (isCHLicense) {
        return this.luckinsIghProviderConfig;
      } else if (selectedEstimate.industry === DiscriminatorIndustry.Electrical) {
        return this.topazProviderConfig;
      } else {
        return this.mockContentProviderConfig;
      }
    })
  );
}
