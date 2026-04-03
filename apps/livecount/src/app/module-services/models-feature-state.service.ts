import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  customerId$: Observable<string> = this.customerFacade.selectedCustomerId$;
  userId$: Observable<string> = this.mepAuthenticateFacade.userId$;
  selectedProject$: Observable<Project> = this.projectsFacade.selectedProject$;
  filesAndFolders$: Observable<FSObject[]> = this.projectsFacade.filesAndFolders$;
  selectedEstimate$: Observable<Estimate> = this.estimatesFacade.selectedEstimate$;
  documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private customerFacade: CustomerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }
}
