import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';

import * as EstimateActions from './estimates.actions';
import { EstimatePartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import { Estimate } from '../models';

@Injectable({
  providedIn: 'root',
})
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));
  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);
  hasEstimatesWithoutAProject$ = this.store.select(estimatesQuery.getHasEstimatesWithoutAProject);
  estimatesForProjectStatus$ = this.store.select(estimatesQuery.getEstimatesForProjectStatus);

  selectedEstimateLoaded$ = this.store.select(estimatesQuery.getSelectedEstimateLoaded);
  selectedEstimate$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));
  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);
  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));
  selectedEstimatePhysicalDrawings$ = this.store.select(estimatesQuery.getSelectedEstimatePhysicalDrawings);
  selectedEstimateRegion$ = this.store.select(estimatesQuery.getRegion);
  selectedEstimateIndustry$ = this.store.select(estimatesQuery.getIndustry);
  selectedEstimateLabor$ = this.store.select(estimatesQuery.getCurrentLaborUnits);
  isSelectedEstimateImperial$ = this.store.pipe(select(estimatesQuery.getIsSelectedEstimateImperial));

  selectedPhysicalDrawing$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawing);
  selectedPhysicalDrawingId$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawingId);

  estimateLaborChangeSaving$ = this.store.select(estimatesQuery.getEstimateLaborChangeSaving);
  estimateSetupUrlForEstimate$ = this.store.select(estimatesQuery.getEstimateSetupNavigationUrl);
  currency$ = this.store.select(estimatesQuery.getCurrency);
  currentStatus$ = this.store.select(estimatesQuery.getCurrentStatus);
  wbsTreeList$ = this.store.select(estimatesQuery.getWbsTreeList);
  isSpinnerVisible$ = this.store.select(estimatesQuery.getSpinnerState);
  isActionResultSuccessfull$ = this.store.select(estimatesQuery.getActionResultState);

  private AttachmentsSliderOpened: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAttachmentsSliderOpened$ = this.AttachmentsSliderOpened.asObservable();

  constructor(private store: Store<EstimatePartialState>) {}

  loadAll() {
    this.store.dispatch(EstimateActions.loadEstimates());
  }

  loadEstimate(id: string) {
    this.store.dispatch(EstimateActions.loadEstimate({ id }));
  }

  loadThumbNails(estimateIds: string[]) {
    this.store.dispatch(EstimateActions.loadThumbNails({ estimateIds }));
  }

  createEstimate(estimate: Estimate, featureScheduleItems: boolean = true) {
    this.store.dispatch(EstimateActions.createEstimate({ estimate, featureScheduleItems }));
  }

  editEstimate(estimate: Estimate, featureScheduleItems: boolean = true) {
    this.store.dispatch(EstimateActions.editEstimate({ estimate, featureScheduleItems }));
  }

  selectEstimate(id: string) {
    this.store.dispatch(EstimateActions.selectEstimate({ id }));
  }

  selectPhysicalDrawing(drawingId: string) {
    this.store.dispatch(EstimateActions.selectPhysicalDrawing({ drawingId }));
  }

  deleteEstimate(id: string) {
    this.store.dispatch(EstimateActions.deleteEstimate({ id }));
  }

  clearSelectedEstimate() {
    this.store.dispatch(EstimateActions.clearSelectedEstimate());
  }

  changeLaborSavingStatus(status: boolean) {
    this.store.dispatch(EstimateActions.changeLaborSavingStatus({ change: status }));
  }

  deleteAllEstimatesForProject(projectId: string) {
    this.store.dispatch(EstimateActions.deleteAllEstimatesForProject({ projectId }));
  }

  toggleAttachmentsSlider(status: boolean) {
    this.AttachmentsSliderOpened.next(status);
  }

  //used by all estimate effects when api call fails
  raiseApiError(error: any) {
    this.store.dispatch(EstimateActions.apiErrorEstimates({ error }));
  }
}
