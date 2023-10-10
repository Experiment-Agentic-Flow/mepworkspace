import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allEstimates$: Observable<Estimate[]>;
  abstract loadAllEstimates();
  abstract createEstimate(estimate: Estimate);
  abstract featureCreateJobs$: Observable<boolean>;
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract hasProjectsFeatureOnLC$: Observable<boolean>;
  abstract isSpinnerVisible$: Observable<boolean>;
  abstract selectedProjectId$: Observable<string>;
}
