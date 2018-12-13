import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ConfigureState, Configure } from './configure.reducer';
import { configureQuery } from './configure.selectors';
import { LoadConfigure, CreateConfigure, ConfigureDelete, EditConfigure, LoadConfigureFlat, SystemMaterialSelected, LoadSystemMaterialParts, TakeoffItemSelected, ResetSelectedMaterial } from './configure.actions';
 
@Injectable({
  providedIn: 'root'
})
export class ConfigureFacade {
  
  loaded$ = this.store.select(configureQuery.getLoaded);
  allConfigure$ = this.store.select(configureQuery.getAllConfigure);
  selectedConfigure$ = this.store.select(configureQuery.getSelectedConfigure);
  loadedFlat$ = this.store.select(configureQuery.getLoadedFlat);
  allConfigureFlat$ = this.store.select(configureQuery.getAllConfigureFlat);
  configureCount$ = this.store.select(configureQuery.getConfigureCount);
  selectedSystemMaterial$ = this.store.select(configureQuery.getSelectedSystemMaterial);
  allSystemMaterialParts$ = this.store.select(configureQuery.getAllSystemMaterialParts);
  loadedSystemMaterialParts$ = this.store.select(configureQuery.getLoadedSystemMaterialParts);
  selectedTakeoffItem$ = this.store.select(configureQuery.getSelectedTakeoffItem);
  allItemSizes$ = this.store.select(configureQuery.getAllItemSizes);


  constructor(private store: Store<{ configure: ConfigureState }>) { }

  loadAll(estimateId: string) {
    this.store.dispatch(new LoadConfigure(estimateId));
  }

  loadAllFlat(estimateId: string) {
    this.store.dispatch(new LoadConfigureFlat(estimateId));
  }

  createConfigure(configure: Configure) {
    this.store.dispatch(new CreateConfigure(configure));
  }

  editConfigure(configure: Configure) {
    this.store.dispatch(new EditConfigure(configure));
  }

  deleteConfigure(configureSelId: string) {
    this.store.dispatch(new ConfigureDelete( configureSelId))
  }

  selectSystemMaterial(id: string) {  // id is the materialjoinId
    this.store.dispatch(new SystemMaterialSelected(id));
  }

  loadSystemMaterialParts(id: string) {
    this.store.dispatch(new LoadSystemMaterialParts(id));
  }

  selectTakeoffItem(id: string) {  // id is the FittingEntryId
    this.store.dispatch(new TakeoffItemSelected(id));
  }

  resetSelectedMaterial() {
    this.store.dispatch(new ResetSelectedMaterial());
  }


}
