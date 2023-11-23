import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import { StateService as SharedProjectsStateService } from '@hcworkspace/shared/platform/projects/feature';
import { Observable } from 'rxjs';

export abstract class StateService extends SharedProjectsStateService {
  abstract estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  abstract hasEstimatesWithoutAProject$: Observable<boolean>;
  abstract featureDuplicateEstimate$: Observable<boolean>
  abstract clearSelectedEstimate();
  abstract duplicateEstimateHubConnection(userId: string);
  abstract disconnectDuplicateEstimateHub(userId: string);
}
