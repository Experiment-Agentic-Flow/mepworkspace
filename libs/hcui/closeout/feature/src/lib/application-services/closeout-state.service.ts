import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class CloseoutStateService {
  abstract hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract exportEstimate(selectedEstimate: Estimate);
}
