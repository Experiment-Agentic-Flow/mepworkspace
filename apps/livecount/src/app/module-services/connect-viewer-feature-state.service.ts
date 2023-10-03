import { Injectable } from '@angular/core';
import { ConnectViewerStateService } from '@hcworkspace/livecount/connect-viewer/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class ConnectViewerFeatureStateService extends ConnectViewerStateService {
  accessToken$: Observable<string>;
  selectedProjectId$: Observable<string> = this.projectsFacade.selectedProjectId$;
  selectedModelConnectFileId$: Observable<string> = this.modelsFacade.selectedConnectFileId$;
  allModels$: Observable<Model3D[]> = this.modelsFacade.models$;
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private modelsFacade: ModelsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
