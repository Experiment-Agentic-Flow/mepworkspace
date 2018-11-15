import { RestSystemService } from './../../../material/services/rest-system.service';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ConfigureState, Configure } from './configure.reducer';
import { configureQuery } from './configure.selectors';
import { LoadConfigure, CreateConfigure, ConfigureDelete, EditConfigure, LoadConfigureFlat } from './configure.actions';
 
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
  constructor(private store: Store<{ configure: ConfigureState }>, private restSystemService: RestSystemService) { }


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
}
