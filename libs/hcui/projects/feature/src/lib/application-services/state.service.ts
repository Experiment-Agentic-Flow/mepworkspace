import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { StateService } from '@hcworkspace/shared/projects/feature';
import { Observable } from 'rxjs';

export abstract class HcuiStateService extends StateService {
  abstract estimatesForProjectStatus$: Observable<ProjectStatus>;
  abstract hasEstimatesWithoutAProject$: Observable<boolean>;
  abstract deleteAllEstimatesForProject(projectId: string);
  abstract clearSelectedEstimate();
}
