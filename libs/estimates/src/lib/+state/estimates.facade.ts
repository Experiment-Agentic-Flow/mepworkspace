import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { EstimatesState, Estimate } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates, CreateEstimate, EstimateSelected, EstimateDelete, SaveEstimates } from './estimates.actions';

@Injectable()
export class EstimatesFacade {

  loaded$ = this.store.select(estimatesQuery.getLoaded);
  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);
  selectedEstimates$ = this.store.select(estimatesQuery.getSelectedEstimates);

  constructor(private store: Store<{ estimates: EstimatesState }>) {}

  loadAll() {
    this.store.dispatch(new LoadEstimates());
  }
  
  createEstimate(estimate: Estimate) {
    this.store.dispatch(new CreateEstimate(estimate));
  }

  selectEstimate(estimate: string) {
    this.store.dispatch(new EstimateSelected(estimate));
  }

  deleteEstimate(selectedIndex: number, estSelId: string){
    this.store.dispatch(new EstimateDelete(selectedIndex, estSelId))
  }

  saveEstimates(estimates: Estimate[]){
    this.store.dispatch(new SaveEstimates(estimates));
  }
}
