import { Observable } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export abstract class StateService {
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract isSendToERPEnabled$: Observable<boolean>;
  abstract isDigitalOrdersEnabled$: Observable<boolean>;

  abstract selectProject(projectId: string);

  abstract getProject(projectId: string);
}
