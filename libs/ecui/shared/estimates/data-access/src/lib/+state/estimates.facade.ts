import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';
import {
  ClearCreatedEstimate,
  ClearDeletedEstimate,
  ClearEstimatesState,
  ClearUpdatedEstimate,
  CreateEstimate,
  DeleteEstimate,
  LoadEstimates,
  OpeningCanvasTab,
  SelectEstimate,
  UpdateEstimate,
} from './estimates.actions';
import { EstimatesPartialState } from './estimates-state.interface';
import { estimatesQuery } from './estimates.selectors';

// DEV: Please sync up with EstimatesFacadeStub (in spec) whenever you change EstimatesFacade
@Injectable()
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));
  allEstimates$ = this.store.pipe(select(estimatesQuery.getAllEstimates));
  error$ = this.store.pipe(select(estimatesQuery.getError));
  selectedEstimate$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));
  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);
  deletedEstimate$ = this.store.pipe(select(estimatesQuery.getDeletedEstimateId));
  createdEstimate$ = this.store.pipe(select(estimatesQuery.getCreatedEstimateId));
  getUpdated$ = this.store.pipe(select(estimatesQuery.getUpdated));
  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));
  isCanvasTabOpening$ = this.store.pipe(select(estimatesQuery.getCanvasTabOpening));

  constructor(private store: Store<EstimatesPartialState>) {}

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

  selectEstimate(id: string) {
    this.store.dispatch(new SelectEstimate(id));
  }

  clearUpdatedEstimate() {
    this.store.dispatch(new ClearUpdatedEstimate());
  }

  clearDeletedEstimate() {
    this.store.dispatch(new ClearDeletedEstimate());
  }

  clearEstimatesState() {
    this.store.dispatch(new ClearEstimatesState());
  }

  clearCreatedEstimate() {
    this.store.dispatch(new ClearCreatedEstimate());
  }

  openingCanvasTab(open: boolean) {
    this.store.dispatch(new OpeningCanvasTab(open));
  }
}
