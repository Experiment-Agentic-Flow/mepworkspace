import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { EstimatesState } from './estimates.reducer';
import { estimatesQuery } from './estimates.selectors';
import {
  LoadEstimates,
  CreateEstimate,
  EstimateSelected,
  EstimateDelete,
  EditEstimate,
  DuplicateEstimate,
  LoadEstimate,
  ApiErrorEstimates,
  SelectPhysicalDrawing,
  FetchThumbNails,
  TransferWonEstimate,
  ReloadEstimate,
  EditEstimateStatus,
  LoadEstimateFinalPricing
} from './estimates.actions';
import { Estimate, DuplicateEstimateViewModel, estimateStatus } from '../models';
import { BehaviorSubject, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));

  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);

  selectedEstimateLoaded$ = this.store.select(estimatesQuery.getSelectedEstimateLoaded);

  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);

  selectedEstimates$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));

  selectedEstimateMeasurementSystem$ = this.store.pipe(select(estimatesQuery.getSelectedEstimateMeasurementSystem));

  isSelectedEstimateImperial$ = this.store.pipe(select(estimatesQuery.getIsSelectedEstimateImperial));

  selectedEstimatePhysicalDrawings$ = this.store.select(estimatesQuery.getSelectedEstimatePhysicalDrawings);

  selectedPhysicalDrawing$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawing);

  selectedPhysicalDrawingId$ = this.store.select(estimatesQuery.getSelectedPhysicalDrawingId);

  estimateLaborChangeSaving$ = this.store.select(estimatesQuery.getEstimateLaborChangeSaving);

  estimateSetupUrlForEstimate$ = this.store.select(estimatesQuery.getEstimateSetupNavigationUrl);

  currency$ = this.store.select(estimatesQuery.getCurrency);

  currentStatus$ = this.store.select(estimatesQuery.getCurrentStatus);

  selectedEstimateLabor$ = this.store.select(estimatesQuery.getCurrentLaborUnits);

  isFinalPricingLoaded$ = this.store.select(estimatesQuery.getIsFinalPricingLoaded);

  private EstimateCreatePopupVisible: BehaviorSubject<boolean> = new BehaviorSubject(false);
  estimateCreatePopupVisibleStatus$ = this.EstimateCreatePopupVisible.asObservable();

  private EstimateEditPopupVisible: BehaviorSubject<boolean> = new BehaviorSubject(false);
  estimateEditPopupVisibleStatus$ = this.EstimateEditPopupVisible.asObservable();

  private EstimateDuplicatePopupVisible: BehaviorSubject<boolean> = new BehaviorSubject(false);
  estimateDuplicatePopupVisibleStatus$ = this.EstimateDuplicatePopupVisible.asObservable();
  selectedEstimateRegion$ = this.store.select(estimatesQuery.getRegion);
  selectedEstimateIndustry$ = this.store.select(estimatesQuery.getIndustry);

  private EstimateDuplicateSpinnerVisible: BehaviorSubject<boolean> = new BehaviorSubject(false);
  estimateDuplicateSpinnerVisibleStatus$ = this.EstimateDuplicateSpinnerVisible.asObservable();

  private FinalPricingCheckInProgress: BehaviorSubject<boolean> = new BehaviorSubject(false);
  finalPricingCheckInProgress$ = this.FinalPricingCheckInProgress.asObservable();

  constructor(private store: Store<{ estimates: EstimatesState }>) {}

  loadAll() {
    this.store.dispatch(new LoadEstimates());
  }

  loadEstimate(id: string) {
    this.store.dispatch(new LoadEstimate(id));
  }

  fetchThumbNails(estimateIds: string[]) {
    this.store.dispatch(new FetchThumbNails(estimateIds));
  }

  createEstimate(estimate: Estimate, featureScheduleItems: boolean) {
    this.store.dispatch(new CreateEstimate(estimate, featureScheduleItems));
  }

  editEstimate(estimate: Estimate, featureScheduleItems: boolean) {
    this.store.dispatch(new EditEstimate(estimate, featureScheduleItems));
  }

  selectEstimate(id: string) {
    this.store.dispatch(new EstimateSelected(id));
  }

  selectPhysicalDrawing(drawingId: string) {
    this.store.dispatch(new SelectPhysicalDrawing(drawingId));
  }

  deleteEstimate(id: string) {
    this.store.dispatch(new EstimateDelete(id));
  }

  duplicateEstimate(model: DuplicateEstimateViewModel) {
    this.store.dispatch(new DuplicateEstimate(model));
  }

  //used by all estimate effects when api call fails
  raiseApiError(errorMessage: any) {
    this.store.dispatch(new ApiErrorEstimates(errorMessage));
  }

  setEstimateCreatePopupVisibleStatus(status: boolean) {
    this.EstimateCreatePopupVisible.next(status);
  }

  setEstimateEditPopupVisibleStatus(status: boolean) {
    this.EstimateEditPopupVisible.next(status);
  }

  setEstimateDuplicatePopupVisibleStatus(status: boolean) {
    this.EstimateDuplicatePopupVisible.next(status);
  }

  setEstimateDuplicateSpinnerVisibleStatus(status: boolean) {
    this.EstimateDuplicateSpinnerVisible.next(status);
  }

  transferWonEstimate(estimate: Estimate, previousStatus: estimateStatus, featureScheduleItems: boolean) {
    this.store.dispatch(new TransferWonEstimate(estimate, previousStatus, featureScheduleItems));
  }

  reloadEstimate(estimate: Estimate) {
    this.store.dispatch(new ReloadEstimate(estimate));
  }

  editEstimateStatus(estimate: Estimate, featureScheduleItems: boolean) {
    this.store.dispatch(new EditEstimateStatus(estimate, featureScheduleItems));
  }

  loadEstimateFinalPricing(estimateId) {
    this.setFinalPricingCheckInProgress(true);
    this.store.dispatch(new LoadEstimateFinalPricing(estimateId));
  }

  setFinalPricingCheckInProgress(status: boolean) {
    this.FinalPricingCheckInProgress.next(status);
  }
}
