import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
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
  abstract companySettings$: Observable<CompanySettings>;
  abstract allUserProjects$: Observable<ProjectResponse[]>;
  abstract selectEstimate(estimateId: string);
}
