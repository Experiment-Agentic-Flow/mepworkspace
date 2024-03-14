import { Observable } from 'rxjs';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { ContactResponse, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';

export abstract class StateService {
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract sessionToken$: Observable<SessionToken>;
  abstract isSendToERPEnabled$: Observable<boolean>;
  abstract isDigitalOrdersEnabled$: Observable<boolean>;
  abstract relationships$: Observable<Paginated<RelationshipResponse>>;
  abstract contacts$: Observable<Paginated<ContactResponse>>;
  abstract deleteOrderCompleted$: Observable<boolean>;

  abstract selectProject(projectId: string);
  abstract getProject(projectId: string);
  abstract loadRelationships(pageNumber: number, pageSize: number, status: string);
  abstract loadContacts(pageNumber: number, pageSize: number, distributorId: string);
  abstract loadErpRegistrations(distributorId: string, queryType: string);
  abstract updateBomLine(bomLineId: string, operations: UpdateBomLineRequest[]);
  abstract createHubConnection(mySubscriptionId: string);
  abstract stopExistingHubConnection(mySubscriptionId: string);
}
