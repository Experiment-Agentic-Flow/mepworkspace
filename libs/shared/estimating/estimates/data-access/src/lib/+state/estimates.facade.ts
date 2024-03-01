import { Injectable } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  Estimate,
  EstimateWithCustomerId,
  MeasurementSystem,
  SubJob,
} from '@hcworkspace/shared/estimating/estimates/model';
import { select, Store } from '@ngrx/store';
import { BehaviorSubject } from 'rxjs';
import * as EstimateActions from './estimates.actions';
import { EstimatePartialState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';

@Injectable({
  providedIn: 'root',
})
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));
  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);
  allEstimatesInfo$ = this.store.select(estimatesQuery.getEstimatesInfo);

  selectedEstimateLoaded$ = this.store.select(estimatesQuery.getSelectedEstimateLoaded);
  selectedEstimate$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));
  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);

  /**
   * This is the selected estimate's project id.
   * Emits NO_PROJECT if the selected estimate has no project.
   * Emits undefined if there is no selected estimate.
   */
  selectedEstimateProjectId$ = this.store.select(estimatesQuery.getSelectedEstimateProjectId);

  isEstimateLinkedToProject$ = this.store.select(estimatesQuery.isEstimateLinkedToProject);

  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));
  selectedEstimatePhysicalDrawings$ = this.store.select(estimatesQuery.getSelectedEstimatePhysicalDrawings);
  selectedEstimateRegion$ = this.store.select(estimatesQuery.getRegion);
  selectedEstimateIndustry$ = this.store.select(estimatesQuery.getIndustry);
  selectedEstimateLabor$ = this.store.select(estimatesQuery.getCurrentLaborUnits);
  isSelectedEstimateImperial$ = this.store.pipe(select(estimatesQuery.getIsSelectedEstimateImperial));

  selectedPhysicalDrawing$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawing);
  selectedPhysicalDrawingId$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawingId);

  estimateLaborChangeSaving$ = this.store.select(estimatesQuery.getEstimateLaborChangeSaving);
  currency$ = this.store.select(estimatesQuery.getCurrency);
  currentStatus$ = this.store.select(estimatesQuery.getCurrentStatus);

  isSpinnerVisible$ = this.store.select(estimatesQuery.getSpinnerState);
  isActionResultSuccessfull$ = this.store.select(estimatesQuery.getActionResultState);
  isMetric$ = this.store.select(estimatesQuery.getIsMetric);
  selectedEstimateSubJobs$ = this.store.select(estimatesQuery.getSubJobs);
  selectedSubJob$ = this.store.select(estimatesQuery.getSelectedSubJob);

  pendingUpdate$ = this.store.select(estimatesQuery.getPendingUpdate);
  nextEstimate$ = this.store.select(estimatesQuery.getNextEstimate);

  private AttachmentsSliderOpened: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAttachmentsSliderOpened$ = this.AttachmentsSliderOpened.asObservable();

  constructor(protected store: Store<EstimatePartialState>) {}

  loadAll() {
    this.store.dispatch(EstimateActions.loadEstimates());
  }

  loadEstimatesInfo() {
    this.store.dispatch(EstimateActions.loadEstimatesInfo());
  }

  loadEstimate(id: string) {
    this.store.dispatch(EstimateActions.loadEstimate({ id }));
  }

  loadThumbNails(estimateIds: string[]) {
    this.store.dispatch(EstimateActions.loadThumbNails({ estimateIds }));
  }

  createEstimate(estimate: Estimate) {
    this.store.dispatch(EstimateActions.createEstimate({ estimate }));
  }

  editEstimate(estimate: Estimate, removeFromActiveEstimates: boolean = false) {
    this.store.dispatch(EstimateActions.editEstimate({ estimate, removeFromActiveEstimates }));
  }

  selectEstimate(id: string) {
    this.store.dispatch(EstimateActions.selectEstimate({ id }));
  }

  selectNextEstimate() {
    this.store.dispatch(EstimateActions.selectNextEstimate());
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

  toggleAttachmentsSlider(status: boolean) {
    this.AttachmentsSliderOpened.next(status);
  }

  //used by all estimate effects when api call fails
  raiseApiError(error: any) {
    this.store.dispatch(EstimateActions.apiErrorEstimates({ error }));
  }

  selectSubJob(subJob: SubJob) {
    this.store.dispatch(EstimateActions.selectSubJob({ subJob }));
  }

  setNextSubJob(estimateId: string, subJob: SubJob) {
    this.store.dispatch(EstimateActions.setNextSubJob({ estimateId, subJob }));
  }

  clearSelectedSubJob() {
    this.store.dispatch(EstimateActions.clearSelectedSubJob());
  }

  setNextEstimate(estimate: EstimateWithCustomerId) {
    this.store.dispatch(EstimateActions.setNextEstimate({ estimate }));
  }

  updateMeasurementAndIndustry(
    estimateId: string,
    systemOfMeasurement: MeasurementSystem,
    industry: DiscriminatorIndustry
  ) {
    this.store.dispatch(EstimateActions.updateMeasurementAndIndustry({ estimateId, systemOfMeasurement, industry }));
  }

  // This method is temporary, necessary ONLY for LiveCount Beta testing
  loadEstimatesSuccess(estimates: Estimate[]) {
    this.store.dispatch(EstimateActions.loadEstimatesSuccess({ estimates }));
  }
}
