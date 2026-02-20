import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import * as ModelsOrchestratorActions from './models-orchestrator/models-orchestrator.actions';
import { ModelsQuery } from './models.selectors';
import {
  AddModelDetails,
  Model3D,
  Template,
  Update3DModelRequest,
} from '@hcworkspace/livecount/models/model';
import { map, merge } from 'rxjs';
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
  model3DProperties$ = this.store.select(ModelsQuery.getModel3DProperties);
  templates$ = this.store.select(ModelsQuery.getTemplates);
  templatesLoaded$ = this.store.select(ModelsQuery.getTemplatesLoaded);
  modelConversionInProgress = this.store.selectSignal(ModelsQuery.getModelConversionInProgress);
  templateSaveResponse$ = merge(
    this.actions$.pipe(
      ofType(ModelsActions.saveTemplateSuccess),
      map((action) => ({ isSuccess: true, template: action.template }))
    ),
    this.actions$.pipe(
      ofType(ModelsActions.saveTemplateFailure),
      map((action) => ({ isSuccess: false, template: action.template }))
    )
  );
  templateDeleteResponse$ = merge(
    this.actions$.pipe(
      ofType(ModelsActions.deleteTemplateSuccess),
      map((action) => ({ isSuccess: true, template: action.template }))
    ),
    this.actions$.pipe(
      ofType(ModelsActions.deleteTemplateFailure),
      map((action) => ({ isSuccess: false, template: action.template }))
    )
  );
  templateUpdateResponse$ = merge(
    this.actions$.pipe(
      ofType(ModelsActions.updateTemplateSuccess),
      map((action) => ({ isSuccess: true, template: action.template }))
    ),
    this.actions$.pipe(
      ofType(ModelsActions.updateTemplateFailure),
      map((action) => ({ isSuccess: false, template: action.template }))
    )
  );
  deleteModelsSuccess$ = this.actions$.pipe(ofType(ModelsActions.deleteModelsSuccess));
  deleteModelsFailure$ = this.actions$.pipe(ofType(ModelsActions.deleteModelsFailure));
  constructor(
    private store: Store<any>,
    private actions$: Actions
  ) {}

  loadModels(estimateId: string, includeFileDownloadURL: boolean) {
    this.store.dispatch(ModelsActions.loadModels({ estimateId, includeFileDownloadURL: includeFileDownloadURL}));
  }

  addModelsButtonClicked() {
    this.store.dispatch(ModelsOrchestratorActions.createHubConnection());
  }

  CancelAddModel() {
    this.store.dispatch(ModelsOrchestratorActions.disconnectHubConnection());
  }

  addModel(model: AddModelDetails) {
    this.store.dispatch(ModelsActions.addModel({ model }));
  }

  updateModels(update3DModelsRequest: Update3DModelRequest[]) {
    this.store.dispatch(ModelsActions.updateModels({ update3DModelsRequest: update3DModelsRequest }));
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

  saveTemplate(template: Template) {
    this.store.dispatch(ModelsActions.saveTemplate({ template }));
  }

  updateTemplate(template: Template) {
    this.store.dispatch(ModelsActions.updateTemplate({ template }));
  }

  deleteTemplate(template: Template) {
    this.store.dispatch(ModelsActions.deleteTemplate({ template }));
  }

  getAllTemplates() {
    this.store.dispatch(ModelsActions.getAllTemplates());
  }

  updateJobModelFileDownloadUrl(jobModelId: string, downloadUrl: string) {
    this.store.dispatch(ModelsActions.updateJobModelFileDownloadUrl({ jobModelId, downloadUrl }));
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

  updateModelConversionInProgress(percentage: number) {
    this.store.dispatch(ModelsActions.updateModelConversionInProgress({ percentage }));
  }

}
