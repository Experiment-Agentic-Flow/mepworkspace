import { Injectable } from '@angular/core';
import { Store, select } from '@ngrx/store';
import * as ModelsActions from './models.actions';
import { ModelsQuery } from './models.selectors';

@Injectable({
  providedIn: 'root',
})
export class ModelsFacade {
  allModels$ = this.store.pipe(select(ModelsQuery.getAllModels));
  modelsLoaded$ = this.store.pipe(select(ModelsQuery.getModelsLoaded));
  loadEstimateModels(estimateId: string) {
    this.store.dispatch(ModelsActions.loadModels({ payload: estimateId }));
  }

  constructor(private store: Store<any>) {}
}
