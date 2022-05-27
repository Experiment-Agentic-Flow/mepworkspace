import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';
import * as AssembliesFeature from './assemblies.reducer';

@Injectable()
export class AssembliesFacade {

  setAssetManagerIsConfigured(isConfigured: boolean) {
    this.store.dispatch(AssembliesActions.setAssetManager({isConfigured}));
  }
  constructor(private readonly store: Store) {}

}
