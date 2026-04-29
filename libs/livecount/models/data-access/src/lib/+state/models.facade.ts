import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import * as ModelsOrchestratorActions from './models-orchestrator/models-orchestrator.actions';
import { ModelsQuery } from './models.selectors';
import {
  AddModelDetails,
  AddModelVersionDetails,
  Update3DModelRequest,
  UpdateModelVersionFieldRequest,
} from '@hcworkspace/livecount/models/model';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class ModelsFacade {
  models$ = this.store.pipe(select(ModelsQuery.getAllModels));
  modelsLoaded$ = this.store.pipe(select(ModelsQuery.getModelsLoaded));
  modelsLoadError$ = this.store.pipe(select(ModelsQuery.getModelsLoadError));
  selectedConnectFileId$ = this.store.select(ModelsQuery.getSelectedConnectFileId);
  model3DTakeoffItemsAdded$ = this.store.select(ModelsQuery.getModel3DTakeoffItemsAdded);
  isModelsOperationInProgress = this.store.selectSignal(ModelsQuery.getIsModelsOperationInProgress);
  modelConversionInProgress = this.store.selectSignal(ModelsQuery.getModelConversionInProgress);
  deleteModelsSuccess$ = this.actions$.pipe(ofType(ModelsActions.deleteModelsSuccess));
  deleteModelsFailure$ = this.actions$.pipe(ofType(ModelsActions.deleteModelsFailure));
  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  loadModels(estimateId: string, includeFileDownloadURL: boolean, checkNewVersionAvailability: boolean) {
    this.store.dispatch(ModelsActions.loadModels({ estimateId, includeFileDownloadURL, checkNewVersionAvailability }));
  }

  addModelsButtonClicked() {
    this.store.dispatch(ModelsOrchestratorActions.createHubConnection());
  }

  cancelAddModel() {
    this.store.dispatch(ModelsOrchestratorActions.disconnectHubConnection());
  }

  addModel(model: AddModelDetails) {
    this.store.dispatch(ModelsActions.addModel({ model }));
  }

  addModelVersion(details: AddModelVersionDetails) {
    this.store.dispatch(ModelsActions.addModelVersion({ details }));
  }

  updateModels(update3DModelsRequest: Update3DModelRequest[]) {
    this.store.dispatch(ModelsActions.updateModels({ update3DModelsRequest: update3DModelsRequest }));
  }

  updateModelVersionField(request: UpdateModelVersionFieldRequest) {
    this.store.dispatch(ModelsActions.updateModelVersionField({ request }));
  }

  selectedModel(connectFileId: string) {
    this.store.dispatch(ModelsActions.selectedModel({ connectFileId }));
  }

  resetModel3DTakeoffItemsAdded() {
    this.store.dispatch(ModelsActions.resetModel3DTakeoffItemsAdded());
  }

  deleteModels(modelIds: string[]) {
    this.store.dispatch(ModelsActions.deleteModels({ modelIds }));
  }

  handleModelConversionSuccess(jobModelId: string) {
    this.store.dispatch(ModelsActions.handleModelConversionSuccess({ jobModelId }));
  }

  handleModelConversionFailure(jobModelId: string) {
    this.store.dispatch(ModelsActions.handleModelConversionFailure({ jobModelId }));
  }

  createDeleteModelsSignalRConnection() {
    this.store.dispatch(ModelsActions.createDeleteModelsSignalRConnection());
  }

  disconnectDeleteModelsSignalR() {
    this.store.dispatch(ModelsActions.disconnectDeleteModelsSignalR());
  }
}
