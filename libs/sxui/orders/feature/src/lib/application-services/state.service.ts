import { Observable } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';

export abstract class StateService {
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract isSendToERPEnabled$: Observable<boolean>;
  abstract isDigitalOrdersEnabled$: Observable<boolean>;
  abstract approvedDistributors$: Observable<MyDistributor[]>;

  abstract selectProject(projectId: string);
  abstract getProject(projectId: string);
  abstract loadMyDistributors();
  abstract loadErpRegistrations(distributorId: string, queryType: string);
  abstract updateBomLines(bomLineId: string, operations: UpdateBomLineRequest[]);
}
