import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/models/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { map } from 'rxjs/operators';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ROUTE_PATHS } from '../app.constants';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class ModelsFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  selectedProjectId$: Observable<string> = this.projectsFacade.selectedProjectId$;
  customerId$: Observable<string> = this.customerFacade.selectedCustomerId$;
  userId$: Observable<string> = this.mepAuthenticateFacade.userId$;

  selectedProject$: Observable<ProjectResponse> = this.projectsFacade.selectedProject$;
  filesAndFolders$: Observable<FSObject[]> = this.projectsFacade.filesAndFolders$;
  selectedEstimate$: Observable<Estimate> = this.estimatesFacade.selectedEstimate$;
  documentManagerRouteLink = `/${ROUTE_PATHS.ATTACHMENTS}`;
  
  constructor(
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade,
    private customerFacade: CustomerFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }
}
