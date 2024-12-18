import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allEstimates$: Observable<EstimateInfo[]>;
  abstract loadAllEstimates();
  abstract createEstimate(estimate: Estimate);
  abstract featureFlagData$: Observable<FeatureToggleData>;
  abstract hasProjectsFeatureOnLC$: Observable<boolean>;
  abstract isSpinnerVisible$: Observable<boolean>;
  abstract selectedProjectId$: Observable<string>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract allUserProjects$: Observable<ProjectResponse[]>;
  abstract selectEstimate(estimateId: string);
}
