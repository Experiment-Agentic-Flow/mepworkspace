import { LuckinsProviderConfig, LuckinsIghProviderConfig } from '@hcworkspace/shared/content-providers/luckins/feature';
import { MockContentProviderConfig } from '@hcworkspace/shared/content-providers/mock-content/feature';
import { StateService } from '../../application-services/state.service';
import { take, map } from 'rxjs/operators';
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
    private takeoffStateService: StateService,
    private estimatesFacade: EstimatesFacade,
    private mockContentProviderConfig: MockContentProviderConfig,
    private luckinsProviderConfig: LuckinsProviderConfig,
    private luckinsIghProviderConfig: LuckinsIghProviderConfig,
    private topazProviderConfig: TopazElectricalProviderConfig
  ) {}

  getContentProvider(): Observable<ContentProviderConfig> {
    return combineLatest([
      this.takeoffStateService.isUkLicense$,
      this.takeoffStateService.isCHLicense$,
      this.estimatesFacade.selectedEstimates$
    ]).pipe(
      take(1),
      map(([isUKLicense, isCHLicense, selectedEstimate]) => {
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
}
