import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/orders/feature';
import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';
import { ContentProcurementSignalrReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { ContactResponse, Paginated, RelationshipResponse } from '@hcworkspace/shared/content/distributor/management/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class OrdersFeatureStateService extends StateService {
  customer$: Observable<Customer>;
  sessionToken$: Observable<SessionToken>;
  selectedProject$: Observable<ProjectResponse>;
  isSendToERPEnabled$: Observable<boolean>;
  isDigitalOrdersEnabled$: Observable<boolean>;
  relationships$: Observable<Paginated<RelationshipResponse>>;
  contacts$: Observable<Paginated<ContactResponse>>;
  deleteOrderCompleted$: Observable<boolean>;

  constructor(
    private projectsFacade: ProjectsFacade,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private distributorManagementFacade: DistributorManagementFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private signalR: ContentProcurementSignalrReceiverService
  ) {
    super();
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.customer$ = this.customerFacade.customer$;
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.relationships$ = this.distributorManagementFacade.relationships$;
    this.contacts$ = this.distributorManagementFacade.contacts$;
    this.isSendToERPEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
    this.isDigitalOrdersEnabled$ = this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_DEV_Digital_Orders));
    this.deleteOrderCompleted$ = this.signalR.deleteOrderCompleted$;
  }

  selectProject(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  getProject(projectId: string) {
    this.projectsFacade.getProject(projectId);
  }

  loadRelationships(pageNumber: number, pageSize: number, status: string) {
    this.distributorManagementFacade.loadRelationships(pageNumber, pageSize, status);
  }

  loadContacts(pageNumber: number, pageSize: number, distributorId: string) {
    this.distributorManagementFacade.loadContacts(pageNumber, pageSize, distributorId);
  }

  loadErpRegistrations(distributorId: string, queryType: string) {
    this.sxuiProjectsFacade.loadErpRegistrations(distributorId, queryType);
  }

  updateBomLine(bomLineId: string, operations: UpdateBomLineRequest[]) {
    this.sxuiProjectsFacade.updateBomLine(bomLineId, operations);
  }

  createHubConnection(mySubscriptionId: string) {
    this.signalR.createHubConnection(mySubscriptionId);
  }

  stopExistingHubConnection(mySubscriptionId: string) {
    this.signalR.stopExistingHubConnection(mySubscriptionId);
  }
}
