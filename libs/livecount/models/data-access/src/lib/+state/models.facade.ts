import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { ModelsQuery } from './models.selectors';
import { AddModelDetails, Model3D } from '@hcworkspace/livecount/models/model';

@Injectable({
  providedIn: 'root',
})
export class ModelsFacade {
  models$ = this.store.pipe(select(ModelsQuery.getAllModels));
  modelsLoaded$ = this.store.pipe(select(ModelsQuery.getModelsLoaded));
  modelsLoadError$ = this.store.pipe(select(ModelsQuery.getModelsLoadError));
  selectedConnectFileId$ = this.store.select(ModelsQuery.getSelectedConnectFileId);
  model3DTakeoffItemsAdded$ = this.store.select(ModelsQuery.getModel3DTakeoffItemsAdded);
  model3DTakeoffItemsAdding$ = this.store.select(ModelsQuery.getModel3DTakeoffItemsAdding);
  model3DProperties$ = this.store.select(ModelsQuery.getModel3DProperties);
  columnOptions$ = this.store.select(ModelsQuery.getColumnOptions);
  constructor(private store: Store<any>) {}

  loadModels(estimateId: string) {
    this.store.dispatch(ModelsActions.loadModels({ estimateId }));
  }

  addModel(model: AddModelDetails) {
    this.store.dispatch(ModelsActions.addModel({ model }));
  }

  updateModel(model: Model3D) {
    this.store.dispatch(ModelsActions.updateModel({ model }));
  }

  selectedModel(connectFileId: string) {
    this.store.dispatch(ModelsActions.selectedModel({ connectFileId }));
  }

  resetModel3DTakeoffItemsAdded() {
    this.store.dispatch(ModelsActions.resetModel3DTakeoffItemsAdded());
  }

  deleteModel(model: Model3D) {
    this.store.dispatch(ModelsActions.deleteModel({ model }));
  }

  loadModelProperties(modelId: string) {
    this.store.dispatch(ModelsActions.loadModelProperties({ modelId }));
  }
}
