import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { EstimatesState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates } from './estimates.actions';

@Injectable()
export class EstimatesFacade {
  loaded$ = this.store.select(estimatesQuery.getLoaded);
  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);
  selectedEstimates$ = this.store.select(estimatesQuery.getSelectedEstimates);

  constructor(private store: Store<{ estimates: EstimatesState }>) {}

  loadAll() {
    this.store.dispatch(new LoadEstimates());
  }
}
