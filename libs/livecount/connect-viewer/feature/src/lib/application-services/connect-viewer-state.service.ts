import { Model3D } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';

export abstract class ConnectViewerStateService {
  abstract accessToken$: Observable<string>;
  abstract selectedProjectId$: Observable<string>;
  abstract selectedModelConnectFileId$: Observable<string>;
  abstract allModels$: Observable<Model3D[]>;
  abstract selectedEstimateId$: Observable<string>;
}
