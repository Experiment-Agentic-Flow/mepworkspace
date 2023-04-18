import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { EstimatesPartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import { LoadEstimates, CreateEstimate, UpdateEstimate, DeleteEstimate, ClearDeletedEstimate, ClearEstimatesState, SelectEstimate, ClearUpdatedEstimate, ClearCreatedEstimate, OpeningCanvasTab } from './estimates.actions';
import { MEPEstimateDto, CreateMEPEstimateDto } from '../models/dto/estimate';

// DEV: Please sync up with EstimatesFacadeStub (in spec) whenever you change EstimatesFacade
@Injectable()
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));
  allEstimates$ = this.store.pipe(select(estimatesQuery.getAllEstimates));
  error$ = this.store.pipe(select(estimatesQuery.getError));
  seletedEstimate$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));
  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);
  deletedEstimate$ = this.store.pipe(select(estimatesQuery.getDeletedEstimateId));
  createdEstimate$ = this.store.pipe(select(estimatesQuery.getCreatedEstimateId));
  getUpdated$ = this.store.pipe(select(estimatesQuery.getUpdated));
  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));
  isCanvasTabOpening$ = this.store.pipe(select(estimatesQuery.getCanvasTabOpening));

  constructor(private store: Store<EstimatesPartialState>) { }

  loadAll() {
    this.store.dispatch(new LoadEstimates());
  }

  createEstimate(estimate: CreateMEPEstimateDto) {
    this.store.dispatch(new CreateEstimate(estimate));
  }

  updateEstimate(estimate: MEPEstimateDto) {
    this.store.dispatch(new UpdateEstimate(estimate));
  }

  deleteEstimate(id: string) {
    this.store.dispatch(new DeleteEstimate(id));
  }

  selectEstimate(id: string){
    this.store.dispatch(new SelectEstimate(id));
  }

  clearUpdatedEstimate(){
    this.store.dispatch(new ClearUpdatedEstimate());
  }

  clearDeletedEstimate(){
    this.store.dispatch(new ClearDeletedEstimate());
  }

  clearEstimatesState(){
    this.store.dispatch(new ClearEstimatesState());
  }

  clearCreatedEstimate() {
    this.store.dispatch(new ClearCreatedEstimate());
  }

  openingCanvasTab(open: boolean) {
    this.store.dispatch(new OpeningCanvasTab(open));
  }
}
