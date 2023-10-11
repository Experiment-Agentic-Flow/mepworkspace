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
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';

@Injectable({
  providedIn: 'root',
})
export class OrdersFeatureStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  sessionToken$: Observable<SessionToken>;
  selectedProject$: Observable<ProjectResponse>;
  isSendToERPEnabled$: Observable<boolean>;
  isDigitalOrdersEnabled$: Observable<boolean>;
  approvedDistributors$: Observable<MyDistributor[]>;

  constructor(
    private projectsFacade: ProjectsFacade,
    private sxuiProjectsFacade: SxuiProjectsFacade,
    private distributorManagementFacade: DistributorManagementFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private customerFacade: CustomerFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.approvedDistributors$ = this.distributorManagementFacade.approvedDistributors$;
    this.isSendToERPEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
    this.isDigitalOrdersEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.SX_DEV_Digital_Orders));
  }

  selectProject(projectId: string) {
    this.projectsFacade.selectProject(projectId);
  }

  getProject(projectId: string) {
    this.projectsFacade.getProject(projectId);
  }

  loadMyDistributors() {
    this.distributorManagementFacade.loadMyDistributors();
  }

  loadErpRegistrations(distributorId: string, queryType: string) {
    this.sxuiProjectsFacade.loadErpRegistrations(distributorId, queryType);
  }

  updateBomLines(bomLineId: string, operations: UpdateBomLineRequest[]) {
    this.sxuiProjectsFacade.updateBomLines(bomLineId, operations);
  }
}
