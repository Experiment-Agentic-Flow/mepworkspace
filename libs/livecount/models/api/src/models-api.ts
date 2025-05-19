import { ModelMetadata } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';

export abstract class ModelsApi {
  // State-based observable
  abstract readonly connectModelsDataDownloaded$: Observable<boolean>;
  abstract readonly allModelMetadata$: Observable<ModelMetadata[]>;
  abstract readonly allModelMetadataLoaded$: Observable<boolean>;
  
  // Action-based observables
  abstract readonly downloadConnectModelsSuccess$: Observable<boolean>;
  abstract readonly downloadConnectModelsFailure$: Observable<boolean>;
  
  // Methods to trigger actions
  abstract getAllModelMetadataForAnEstimate(estimateId: string): void;
}
