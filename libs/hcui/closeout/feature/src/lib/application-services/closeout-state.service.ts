import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class CloseoutStateService {
  abstract allEstimates$: Observable<Estimate[]>;
  abstract currency$: Observable<string>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract featureNewApplicationNavigation$: Observable<boolean>;
  abstract featureWbs$: Observable<boolean>;
  abstract hideSystems$: Observable<boolean>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedEstimateId$: Observable<string>;

  abstract exportEstimate(selectedEstimateId: Estimate);
}
