import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ConfigureMaterialState, ConfigureMaterial } from './configurematerial.reducer';
import { configureMaterialQuery } from './configurematerial.selectors';
import { LoadConfigureMaterial, CreateConfigureMaterial, ConfigureMaterialDelete, EditConfigureMaterial, LoadConfigureMaterialFlat, SystemMaterialSelected, LoadSystemMaterialParts } from './configurematerial.actions';
 
@Injectable({
  providedIn: 'root'
})
export class ConfigureMaterialFacade {
  
  loaded$ = this.store.select(configureMaterialQuery.getLoaded);
  allConfigureMaterial$ = this.store.select(configureMaterialQuery.getAllConfigureMaterial);
  selectedConfigureMaterial$ = this.store.select(configureMaterialQuery.getSelectedConfigureMaterial);
  loadedFlat$ = this.store.select(configureMaterialQuery.getLoadedFlat);
  allConfigureMaterialFlat$ = this.store.select(configureMaterialQuery.getAllConfigureMaterialFlat);
  configureMaterialCount$ = this.store.select(configureMaterialQuery.getConfigureMaterialCount);
  selectedSystemMaterial$ = this.store.select(configureMaterialQuery.getSelectedSystemMaterial);
  allSystemMaterialParts$ = this.store.select(configureMaterialQuery.getAllSystemMaterialParts);
  loadedSystemMaterialParts$ = this.store.select(configureMaterialQuery.getLoadedSystemMaterialParts);


  constructor(private store: Store<{ configure: ConfigureMaterialState }>) { }

  loadAll(estimateId: string, context: string) {
    this.store.dispatch(new LoadConfigureMaterial(estimateId, context));
  }

  loadAllFlat(estimateId: string) {
    this.store.dispatch(new LoadConfigureMaterialFlat(estimateId));
  }

  createConfigureMaterial(configure: ConfigureMaterial) {
    this.store.dispatch(new CreateConfigureMaterial(configure));
  }

  editConfigureMaterial(configure: ConfigureMaterial) {
    this.store.dispatch(new EditConfigureMaterial(configure));
  }

  deleteConfigureMaterial(configureSelId: string) {
    this.store.dispatch(new ConfigureMaterialDelete( configureSelId))
  }

  selectSystemMaterial(id: string) {  // id is the materialjoinId
    this.store.dispatch(new SystemMaterialSelected(id));
  }

  loadSystemMaterialParts(id: string) {
    this.store.dispatch(new LoadSystemMaterialParts(id));
  }
}
