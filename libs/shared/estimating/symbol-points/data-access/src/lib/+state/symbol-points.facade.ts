import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromSymbolPoints from './symbol-points.reducer';
import { symbolPointsQuery } from './symbol-points.selectors';
import * as symbolPointsActions from './symbol-points.actions';

@Injectable()
export class SymbolPointsFacade {
  allSymbolPoints$ = this.store.select(symbolPointsQuery.getSymbolPoints);
  loadSymbolPointsStatus$ = this.store.select(symbolPointsQuery.getSymbolPointsLoaded);
  selectedSymbolPoints$ = this.store.select(symbolPointsQuery.getSelectedSymbolPoints);
  selectedSymbolPointIds$ = this.store.select(symbolPointsQuery.getSelectedSymbolPointIds);
  LoadSelectedSymbolPointIds$ = this.store.select(symbolPointsQuery.getSelectedSymbolPointIdsStatus);

  updatedSymbolPointIds$ = this.store.select(symbolPointsQuery.updatedSymbolPointIds);
  LoadUpdatedSymbolPointIdsStatus$ = this.store.select(symbolPointsQuery.updatedSymbolPointIdsStatus);

  constructor(private store: Store<fromSymbolPoints.SymbolPointsPartialState>) {}

  public loadSymbolPoints() {
    this.store.dispatch(symbolPointsActions.loadSymbolPoints());
  }

  public loadSelectedSymbolPointIds() {
    this.store.dispatch(symbolPointsActions.loadSelectedSymbolPointIds());
  }

  public saveSelectedSymbolPointIds(data: string[]) {
    this.store.dispatch(symbolPointsActions.loadUpdatedSymbolPointIds({ payload: data }));
  }
}
