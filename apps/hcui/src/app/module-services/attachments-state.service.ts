import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/shared/estimating/attachments/feature';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AttachmentsStateService extends StateService {
  accessToken$: Observable<string>;
  connectProject$: Observable<ProjectResponse>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private projectsFacade: ProjectsFacade
  ) {
    super();

    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.connectProject$ = this.projectsFacade.selectedProject$;
  }

  clearSelectedEstimate() {
    this.estimatesFacade.clearSelectedEstimate();
  }
}
