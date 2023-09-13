import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { ModelsQuery } from './models.selectors';
import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';
import { take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ModelsFacade {
  models$ = this.store.pipe(select(ModelsQuery.getAllModels));
  modelsLoaded$ = this.store.pipe(select(ModelsQuery.getModelsLoaded));
  modelsLoadError$ = this.store.pipe(select(ModelsQuery.getModelsLoadError));
  selectedModelId$ = this.store.select(ModelsQuery.getSelectedModelId);

  loadEstimateModels(psetParams: PsetParams) {
    this.store
      .select(ModelsQuery.getAllModels)
      .pipe(take(1))
      .subscribe((models) => {
        this.store.dispatch(ModelsActions.loadModels({ psetParams }));
        const previousEstimateId = models[0]?.estimateId;
        if (psetParams.estimateId !== previousEstimateId) {
          this.store.dispatch(ModelsActions.clearSelectedModel());
        }
      });
  }

  addModel(model: Model3D) {
    this.store.dispatch(ModelsActions.addModel({ model }));
  }

  updateModel(model: Model3D) {
    this.store.dispatch(ModelsActions.updateModel({ model }));
  }

  selectedModel(modelId: string) {
    this.store.dispatch(ModelsActions.selectedModel({ modelId }));
  }

  clearSelectedModel() {
    this.store.dispatch(ModelsActions.clearSelectedModel());
  }
  constructor(private store: Store<any>) {}
}
