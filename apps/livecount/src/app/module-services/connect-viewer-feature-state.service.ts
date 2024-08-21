import { Injectable } from '@angular/core';
import { ConnectViewerStateService } from '@hcworkspace/livecount/connect-viewer/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D } from '@hcworkspace/livecount/models/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { highlight3DObjectsIdentifier, QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

@Injectable({ providedIn: 'root' })
export class ConnectViewerFeatureStateService extends ConnectViewerStateService {
  accessToken$: Observable<string>;
  selectedProjectId$: Observable<string> = this.projectsFacade.selectedProjectId$;
  selectedConnectFileId$: Observable<string> = this.modelsFacade.selectedConnectFileId$;
  allModels$: Observable<Model3D[]> = this.modelsFacade.models$;
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  selectedRowItem$: Observable<QuantityTakeoffItem> = this.quantityTakeoffManagerFacade.selectedRowItem$;
  Objects3DToHighlight$: Observable<highlight3DObjectsIdentifier> = this.quantityTakeoffManagerFacade.Objects3DToHighlight$;
  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private projectsFacade: ProjectsFacade,
    private modelsFacade: ModelsFacade,
    private estimatesFacade: EstimatesFacade,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
