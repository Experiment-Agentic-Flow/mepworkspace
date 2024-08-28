import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ContentProviderItemLibraryFeatureStateService } from '@hcworkspace/hcui/content-provider/item-library/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({ providedIn: 'root' })
export class ContentProviderItemLibraryStateService extends ContentProviderItemLibraryFeatureStateService {
  currentIndustry$: Observable<DiscriminatorIndustry>;
  featureFlagData$: Observable<FeatureToggleData>;

  constructor(featureFlagsApi: FeatureFlagsApi, estimateFacade: EstimatesFacade) {
    super();
    this.currentIndustry$ = estimateFacade.selectedEstimate$.pipe(map((estimate) => estimate?.industry));
    this.featureFlagData$ = featureFlagsApi.featureFlagData$;
  }
}
