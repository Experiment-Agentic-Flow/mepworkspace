import { FeatureToggleData } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class CloseoutStateService {
  abstract hideSystems$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract selectedEstimate$: Observable<Estimate>;
  abstract isBaseManageWbsEnabled$: Observable<boolean>;
  abstract exportEstimate(selectedEstimate: Estimate);
}
