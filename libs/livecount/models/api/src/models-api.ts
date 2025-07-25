import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';

export abstract class ModelsApi {
  // State-based observable
  abstract readonly modelsLoaded$: Observable<boolean>;
  abstract readonly models$: Observable<Model3D[]>;
  
  // Methods
  abstract updateModels(update3DModelRequest: Update3DModelRequest[]): void;
}
