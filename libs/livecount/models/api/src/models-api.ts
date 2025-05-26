import { Model3D } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';

export abstract class ModelsApi {
  // State-based observable
  abstract readonly modelsLoaded$: Observable<boolean>;
  abstract readonly models$: Observable<Model3D[]>;
}
