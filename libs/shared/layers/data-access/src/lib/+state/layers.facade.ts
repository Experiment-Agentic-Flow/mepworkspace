import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';
import * as fromLayers from './layers.reducer';
import { layersQuery } from './layers.selectors';

@Injectable()
export class LayersFacade {
  activeForestId$ = this.store.pipe(select(layersQuery.getCurrentForestId));
  activeTreeId$ = this.store.pipe(select(layersQuery.getCurrentTreeId));
  activeLayers$ = this.store.pipe(select(layersQuery.getLayers));

  constructor(private store: Store<fromLayers.LayersPartialState>) { }

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
