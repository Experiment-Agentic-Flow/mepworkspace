import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { Observable } from 'rxjs';

export abstract class ModelsApi {
  // State-based observable
  abstract readonly modelsLoaded$: Observable<boolean>;
  abstract readonly models$: Observable<Model3D[]>;

  // Methods
  abstract updateModels(update3DModelRequest: Update3DModelRequest[]): void;

  // SignalR notification handlers — called by the centralized SignalR effects
  abstract handleDeleteModelsSignalRSuccess(modelIds: string[]): void;
  abstract handleDeleteModelsSignalRFailure(error: string): void;
  abstract handleModelConversionSuccess(jobModelId: string): void;
  abstract handleModelConversionFailure(jobModelId: string): void;
  abstract updateModelConversionInProgress(percentage: number): void;
}
