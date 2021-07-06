import { Injectable } from '@angular/core';

import { select, Store, Action } from '@ngrx/store';

import * as fromSymbolPoints from './symbol-points.reducer';
import * as SymbolPointsSelectors from './symbol-points.selectors';
import * as symbolPointsActions from './symbol-points.actions';

@Injectable()
export class SymbolPointsFacade {
  loaded$ = this.store.pipe(select(SymbolPointsSelectors.symbolPointsQuery.getSymbolPointIDsStatus));
  symbolPointIDs$ = this.store.select(SymbolPointsSelectors.symbolPointsQuery.getSymbolPointIDs);
  allSymbolPoints$ = this.store.select(SymbolPointsSelectors.symbolPointsQuery.getSymbolPoints);
  LoadSymbolPointsStatus$ = this.store.select(SymbolPointsSelectors.symbolPointsQuery.getSymbolPointsStatus);
  constructor(private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  dispatch(action: Action) {
    this.store.dispatch(action);
  }

  public loadSymbolPointIDs(){
    this.store.dispatch(symbolPointsActions.loadSymbolPointIDs());
  }

  public getSymbolPoints(data:any[]){
    this.store.dispatch(symbolPointsActions.loadSymbolPoints({payload: data}));
  }
}

