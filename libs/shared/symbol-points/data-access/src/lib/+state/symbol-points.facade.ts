import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromSymbolPoints from './symbol-points.reducer';
import { symbolPointsQuery } from './symbol-points.selectors';
import * as symbolPointsActions from './symbol-points.actions';

@Injectable()
export class SymbolPointsFacade {

  allSymbolPoints$ = this.store.select(symbolPointsQuery.getSymbolPoints);
  loadSymbolPointsStatus$ = this.store.select(symbolPointsQuery.getSymbolPointsLoaded);
  constructor(private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  public loadSymbolPointIDs(){
    this.store.dispatch(symbolPointsActions.loadSymbolPointIDs());
  }

}

