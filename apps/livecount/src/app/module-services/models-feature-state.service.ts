import { Injectable } from '@angular/core';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';
import { ROUTE_PATHS } from '@hcworkspace/livecount/utilities/routing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  customerId$: Observable<string> = this.customerFacade.selectedCustomerId$;
  userId$: Observable<string> = this.mepAuthenticateFacade.userId$;
  selectedProject$: Observable<ProjectResponse> = this.projectsFacade.selectedProject$;
  filesAndFolders$: Observable<FSObject[]> = this.projectsFacade.filesAndFolders$;
  selectedEstimate$: Observable<Estimate> = this.estimatesFacade.selectedEstimate$;
  documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;
  model3DProperties$: Observable<PropertyInfo[]> = this.modelsFacade.model3DProperties$;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private customerFacade: CustomerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private modelsFacade: ModelsFacade
  ) {
    super();
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }
}
