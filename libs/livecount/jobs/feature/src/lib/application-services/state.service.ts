import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { Estimate, EstimateInfo } from '@hcworkspace/shared/estimating/estimates/model';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allEstimates$: Observable<EstimateInfo[]>;
  abstract createEstimate(estimate: Estimate);
  abstract hasProjectsFeatureOnLC$: Observable<boolean>;
  abstract isSpinnerVisible$: Observable<boolean>;
  abstract selectedProjectId$: Observable<string>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract allUserProjects$: Observable<Project[]>;
  abstract selectEstimate(estimateId: string);
}
