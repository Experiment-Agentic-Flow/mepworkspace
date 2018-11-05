import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { ConfigureState } from './configure.reducer';
import { configureQuery } from './configure.selectors';
import { LoadConfigure } from './configure.actions';

@Injectable()
export class ConfigureFacade {
  loaded$ = this.store.select(configureQuery.getLoaded);
  allConfigure$ = this.store.select(configureQuery.getAllConfigure);
  selectedConfigure$ = this.store.select(configureQuery.getSelectedConfigure);

  constructor(private store: Store<{ configure: ConfigureState }>) {}

  loadAll() {
    this.store.dispatch(new LoadConfigure());
  }
}
