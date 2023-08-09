import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { ModelsQuery } from './models.selectors';
import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';

@Injectable({
  providedIn: 'root',
})
export class ModelsFacade {
  models$ = this.store.pipe(select(ModelsQuery.getAllModels));
  modelsLoaded$ = this.store.pipe(select(ModelsQuery.getModelsLoaded));
  modelsLoadError$ = this.store.pipe(select(ModelsQuery.getModelsLoadError));
  
  loadEstimateModels(psetParams:PsetParams) {
    this.store.dispatch(ModelsActions.loadModels({ psetParams }));
  }

  addOrUpdateModel(model: Model3D){
    this.store.dispatch(ModelsActions.addOrUpdateModel({ model }));
  }

  constructor(private store: Store<any>) {}
}
