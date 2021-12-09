import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import { StateService as SharedProjectsStateService } from '@hcworkspace/shared/projects/feature';
import { Observable } from 'rxjs';

export abstract class StateService extends SharedProjectsStateService {
  abstract estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  abstract hasEstimatesWithoutAProject$: Observable<boolean>;
  abstract deleteAllEstimatesForProject(projectId: string);
  abstract clearSelectedEstimate();
}
