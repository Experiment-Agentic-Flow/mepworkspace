import {
  LoadEstimates,
  CreateEstimate,
  EstimateSelected,
  EstimateDelete,
  EditEstimate,
  LoadEstimate,
  ApiErrorEstimates,
  SelectPhysicalDrawing,
  FetchThumbNails,
  ClearSelectedEstimate,
  ChangeLaborSavingStatus,
  DeleteAllEstimatesForProject,
} from './estimates.actions';
import { BehaviorSubject } from 'rxjs';
import { Estimate } from '../models';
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

  hasEstimatesWithoutAProject$ = this.store.select(estimatesQuery.getHasEstimatesWithoutAProject);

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

  selectedEstimateRegion$ = this.store.select(estimatesQuery.getRegion);
  selectedEstimateIndustry$ = this.store.select(estimatesQuery.getIndustry);

  private AttachmentsSliderOpened: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAttachmentsSliderOpened$ = this.AttachmentsSliderOpened.asObservable();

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

  createEstimate(
    estimate: Estimate,
    featureScheduleItems: boolean = true
  ) {
    this.store.dispatch(new CreateEstimate(estimate, featureScheduleItems));
  }

  editEstimate(estimate: Estimate, featureScheduleItems: boolean = true) {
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

  //used by all estimate effects when api call fails
  raiseApiError(errorMessage: any) {
    this.store.dispatch(new ApiErrorEstimates(errorMessage));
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
