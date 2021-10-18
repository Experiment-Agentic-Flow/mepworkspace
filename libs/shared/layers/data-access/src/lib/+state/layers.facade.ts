import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromLayers from './layers.reducer';
import * as LayersSelectors from './layers.selectors';

@Injectable()
export class LayersFacade {
  activeForestId$ = this.store.pipe(select(LayersSelectors.getCurrentForestId));
  activeTreeId$ = this.store.pipe(select(LayersSelectors.getCurrentTreeId));

  constructor(private store: Store<fromLayers.LayersPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
