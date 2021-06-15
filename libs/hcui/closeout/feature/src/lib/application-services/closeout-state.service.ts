import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class CloseoutStateService {
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract featureWbs$: Observable<boolean>;
  abstract hideSystems$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;

  abstract exportEstimate(selectedEstimateId: Estimate);
}
