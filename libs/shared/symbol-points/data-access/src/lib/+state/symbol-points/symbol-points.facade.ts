import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromSymbolPoints from './symbol-points.reducer';
import * as SymbolPointsSelectors from './symbol-points.selectors';

@Injectable()
export class SymbolPointsFacade {
  loaded$ = this.store.pipe(select(SymbolPointsSelectors.getSymbolPointsLoaded));
  allSymbolPoints$ = this.store.pipe(select(SymbolPointsSelectors.getAllSymbolPoints));
  selectedSymbolPoints$ = this.store.pipe(select(SymbolPointsSelectors.getSelected));

  constructor(private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }
}
