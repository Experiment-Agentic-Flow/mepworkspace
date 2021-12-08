import { HcuiProjectStatus } from "@hcworkspace/hcui/projects/model";
import { StateService } from '@hcworkspace/shared/projects/feature';
import { Observable } from 'rxjs';

export abstract class HcuiStateService extends StateService {
  abstract license$: Observable<any>;
  abstract estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  abstract hasEstimatesWithoutAProject$: Observable<boolean>;
  abstract deleteAllEstimatesForProject(projectId: string);
  abstract clearSelectedEstimate();
}
