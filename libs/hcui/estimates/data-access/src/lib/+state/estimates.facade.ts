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
  EditEstimateStatus,
  ClearSelectedEstimate,
  ChangeLaborSavingStatus,
  DeleteAllEstimatesForProject,
} from './estimates.actions';
import { BehaviorSubject } from 'rxjs';
import { Estimate, DuplicateEstimateViewModel } from '../models';
import { EstimatesState } from './estimates.reducer';
import { Injectable } from '@angular/core';
import { estimatesQuery } from './estimates.selectors';
import { select, Store } from '@ngrx/store';
@Injectable({
  providedIn: 'root',
})
export class EstimatesFacade {
  loaded$ = this.store.pipe(select(estimatesQuery.getLoaded));

  allEstimates$ = this.store.select(estimatesQuery.getAllEstimates);

  hasEstimatesWithoutAProject$ = this.store.select(estimatesQuery.gethasEstimatesWithoutAProject);

  selectedEstimateLoaded$ = this.store.select(estimatesQuery.getSelectedEstimateLoaded);

  selectedEstimateId$ = this.store.select(estimatesQuery.getSelectedId);

  selectedEstimate$ = this.store.pipe(select(estimatesQuery.getSelectedEstimate));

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
  wbsTreeList$ = this.store.select(estimatesQuery.getWbsTreeList);

  isSpinnerVisible$ = this.store.select(estimatesQuery.getSpinnerState);

  isActionResultSuccessfull$ = this.store.select(estimatesQuery.getActionResultState);

  estimatesForProjectStatus$ = this.store.select(estimatesQuery.getEstimatesForProjectStatus);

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

  private AttachmentsSliderOpened: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAttachmentsSliderOpened$ = this.AttachmentsSliderOpened.asObservable();

  constructor(private store: Store<{ estimates: EstimatesState }>) {}

  loadAll(isNewEstimatesFeatureEnabled: boolean) {
    this.store.dispatch(new LoadEstimates(isNewEstimatesFeatureEnabled));
  }

  loadEstimate(id: string) {
    this.store.dispatch(new LoadEstimate(id));
  }

  fetchThumbNails(estimateIds: string[]) {
    this.store.dispatch(new FetchThumbNails(estimateIds));
  }

  createEstimate(
    estimate: Estimate,
    featureScheduleItems: boolean = true,
    isNewEstimatesFeatureEnabled: boolean = true
  ) {
    this.store.dispatch(new CreateEstimate(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled));
  }

  editEstimate(estimate: Estimate, featureScheduleItems: boolean = true, isNewEstimatesFeatureEnabled: boolean = true) {
    this.store.dispatch(new EditEstimate(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled));
  }

  selectEstimate(id: string) {
    this.store.dispatch(new EstimateSelected(id));
  }

  selectPhysicalDrawing(drawingId: string) {
    this.store.dispatch(new SelectPhysicalDrawing(drawingId));
  }

  deleteEstimate(id: string, isNewEstimatesFeatureEnabled: boolean = false) {
    this.store.dispatch(new EstimateDelete(id, isNewEstimatesFeatureEnabled));
  }

  duplicateEstimate(model: DuplicateEstimateViewModel, isNewEstimatesFeatureEnabled: boolean) {
    this.store.dispatch(new DuplicateEstimate(model, isNewEstimatesFeatureEnabled));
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

  editEstimateStatus(estimate: Estimate, featureScheduleItems: boolean, isNewEstimatesFeatureEnabled: boolean) {
    this.store.dispatch(new EditEstimateStatus(estimate, featureScheduleItems, isNewEstimatesFeatureEnabled));
  }

  clearSelectedEstimate() {
    this.store.dispatch(new ClearSelectedEstimate());
  }

  changeLaborSavingStatus(status: boolean) {
    this.store.dispatch(new ChangeLaborSavingStatus(status));
  }

  toggleAttachmentsSlider(status: boolean) {
    this.AttachmentsSliderOpened.next(status);
  }

  deleteAllEstimatesForProject(projectId: string){
    this.store.dispatch(new DeleteAllEstimatesForProject(projectId));
  }
}
