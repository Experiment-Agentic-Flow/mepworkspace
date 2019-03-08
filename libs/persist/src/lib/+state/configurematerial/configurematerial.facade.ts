import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ConfigureMaterialState, ConfigureMaterialView } from './configurematerial.reducer';
import { configureMaterialQuery } from './configurematerial.selectors';
import { CreateConfigureMaterial, ConfigureMaterialDelete, EditConfigureMaterial, LoadConfigureMaterialFlat, ConfigureMaterialSelected, LoadConfigureMaterialParts, TakeoffItemSelected, ResetSelectedMaterial, ItemSizeSelected, UnloadPricing, CreateNewItem, LoadConfigureMaterialByContext, LoadConfigureItemByContext, LoadConfigureMaterialByEstimate, CreateNewBDItem, ReloadConfigureMaterialForEstimate } from './configurematerial.actions';
import { CustomItem } from '@hcworkspace/persist';
 
@Injectable({
  providedIn: 'root'
})
export class ConfigureMaterialFacade {
  
  loadedConfigureMaterialByEstimate$ = this.store.select(configureMaterialQuery.getLoadedForEstimate);
  loadedConfigureMaterialsByContext$ = this.store.select(configureMaterialQuery.getLoadedConfigureMaterialsByContext);
  allConfigureMaterialByEstimate$ = this.store.select(configureMaterialQuery.getAllConfigureMaterial);
  allConfigureMaterialContext$ = this.store.select(configureMaterialQuery.getAllConfigureMaterialContext);
  selectedConfigureMaterial$ = this.store.select(configureMaterialQuery.getSelectedConfigureMaterial);
  loadedFlat$ = this.store.select(configureMaterialQuery.getLoadedFlat);
  allConfigureMaterialFlat$ = this.store.select(configureMaterialQuery.getAllConfigureMaterialFlat);
  configureMaterialCount$ = this.store.select(configureMaterialQuery.getConfigureMaterialCount);
  selectedSystemMaterial$ = this.store.select(configureMaterialQuery.getSelectedTakeoffConfigureMaterial);
  allConfigureMaterialParts$ = this.store.select(configureMaterialQuery.getAllConfigureMaterialParts);
  loadedConfigureMaterialParts$ = this.store.select(configureMaterialQuery.getLoadedConfigureMaterialParts);
  allConfigureItemContext$ = this.store.select(configureMaterialQuery.getAllConfigureItemByContext);
  loadedConfigureItemsByContext$ = this.store.select(configureMaterialQuery.getLoadedConfigureItemsByContext);
  allItemSizes$ = this.store.select(configureMaterialQuery.getAllItemSizes);
  selectedItemSize$ = this.store.select(configureMaterialQuery.getSelectedItemSize);
  takeoffItemPricing$ = this.store.select(configureMaterialQuery.getTakeoffItemPricing);
  constructor(private store: Store<{ configure: ConfigureMaterialState }>) { }

  loadAllConfigureMaterialByEstimate(estimateId: string, context: string) {
    this.store.dispatch(new LoadConfigureMaterialByEstimate(estimateId, context));
  }

  loadAllConfigureMaterialByContext(context: string) {
    this.store.dispatch(new LoadConfigureMaterialByContext(context));
  }

  loadAllFlat(estimateId: string) {
    this.store.dispatch(new LoadConfigureMaterialFlat(estimateId));
  }

  createConfigureMaterial(configure: ConfigureMaterialView) {
    this.store.dispatch(new CreateConfigureMaterial(configure));
  }

  editConfigureMaterial(configure: ConfigureMaterialView) {
    this.store.dispatch(new EditConfigureMaterial(configure));
  }

  deleteConfigureMaterial(configureSelId: string) {
    this.store.dispatch(new ConfigureMaterialDelete( configureSelId));
  }

  selectConfigureMaterial(configurematerialId: string, materialjointId: string) {  // id is the materialjointId
    this.store.dispatch(new ConfigureMaterialSelected(configurematerialId, materialjointId));
  }

  loadConfigureMaterialParts(id: string) {
    this.store.dispatch(new LoadConfigureMaterialParts(id));
  }

  loadAllConfigureItemByContext(context: string) {
    this.store.dispatch(new LoadConfigureItemByContext(context));
  }

  selectTakeoffItem(id: string) {  // id is the FittingEntryId
    this.store.dispatch(new TakeoffItemSelected(id));
  }

  resetSelectedMaterial() {
    this.store.dispatch(new ResetSelectedMaterial());
  }

  selectItemSize(size: string, key: number) {
    this.store.dispatch(new ItemSizeSelected(size, key));
  }

  unloadPricing() {
    this.store.dispatch(new UnloadPricing());
  }

  createNewItem(item: CustomItem) {
    this.store.dispatch(new CreateNewItem(item));
  }
  
  createNewBDItem(fittingEntryId: string){
    this.store.dispatch(new CreateNewBDItem(fittingEntryId));
  }

  reloadConfigureMaterialForEstimate() {
    this.store.dispatch(new ReloadConfigureMaterialForEstimate());
  }





}
