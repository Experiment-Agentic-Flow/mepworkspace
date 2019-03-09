import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { EstimatesState, Estimate } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates, CreateEstimate, EstimateSelected, EstimateDelete, EditEstimate } from './estimates.actions';
 

@Injectable({
  providedIn: 'root'
})
export class EstimatesFacade {

  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));
  allEstimates$ = this.store.pipe(select(estimatesQuery.getAllEstimates));
  selectedEstimates$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));
  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));

  constructor(private store: Store<{ estimates: EstimatesState }>) {}

  loadAll() {
    this.store.dispatch(new LoadEstimates());
  }
  
  createEstimate(estimate: Estimate) {
    this.store.dispatch(new CreateEstimate(estimate));
  }

  editEstimate(estimate: Estimate){
    this.store.dispatch(new EditEstimate(estimate));
  }

  selectEstimate(id: string) {
    this.store.dispatch(new EstimateSelected(id));
  }

  deleteEstimate(id: string){
    this.store.dispatch(new EstimateDelete(id))
  }
}
