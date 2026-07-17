import { Injectable } from '@angular/core';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Observable } from 'rxjs';
import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';
import { ModelsFacade } from '../+state/models.facade';

@Injectable({
  providedIn: 'root',
})
export class ModelsApiService implements ModelsApi {
  // State-based observable
  readonly modelsLoaded$: Observable<boolean>;
  readonly models$: Observable<Model3D[]>;

  constructor(private modelsFacade: ModelsFacade) {
    this.modelsLoaded$ = this.modelsFacade.modelsLoaded$;
    this.models$ = this.modelsFacade.models$;
  }

  updateModels(update3DModelRequest: Update3DModelRequest[]): void {
    this.modelsFacade.updateModels(update3DModelRequest);
  }

  handleDeleteModelsSignalRSuccess(modelIds: string[]): void {
    this.modelsFacade.handleDeleteModelsSignalRSuccess(modelIds);
  }

  handleDeleteModelsSignalRFailure(error: string): void {
    this.modelsFacade.handleDeleteModelsSignalRFailure(error);
  }

  handleModelConversionSuccess(jobModelId: string): void {
    this.modelsFacade.handleModelConversionSuccess(jobModelId);
  }

  handleModelConversionFailure(jobModelId: string): void {
    this.modelsFacade.handleModelConversionFailure(jobModelId);
  }

  updateModelConversionInProgress(percentage: number): void {
    this.modelsFacade.updateModelConversionInProgress(percentage);
  }
}
