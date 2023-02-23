import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderItemLibraryFeatureStateService } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentProviderItemLibraryStateService extends ContentProviderItemLibraryFeatureStateService {
  currentIndustry$: Observable<DiscriminatorIndustry>;
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(licenseFacade: LicenseFacade, estimateFacade: EstimatesFacade) {
    super();
    this.currentIndustry$ = estimateFacade.selectedEstimate$.pipe(map((estimate) => estimate?.industry));
    this.featureFlagData$ = licenseFacade.featureFlagData$;
  }
}
