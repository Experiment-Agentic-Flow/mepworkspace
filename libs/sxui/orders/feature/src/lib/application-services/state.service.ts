import { Observable } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

export abstract class StateService {
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract isSendToERPEnabled$: Observable<boolean>;
}
