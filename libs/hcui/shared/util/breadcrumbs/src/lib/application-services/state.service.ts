import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

export abstract class BreadcrumbsStateService {
  abstract selectedEstimate$: Observable<Estimate>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract allUserProjects$: Observable<any>;
  abstract isEstimatesLandingPageEnabled$: Observable<boolean>;
}
