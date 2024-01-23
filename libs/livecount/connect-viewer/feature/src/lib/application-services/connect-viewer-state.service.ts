import { Model3D } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';

export abstract class ConnectViewerStateService {
  abstract accessToken$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
  abstract selectedConnectFileId$: Observable<string>;
  abstract allModels$: Observable<Model3D[]>;
  abstract selectedEstimateId$: Observable<string>;
  abstract selectedRowItem$: Observable<QuantityTakeoffItem>;
}
