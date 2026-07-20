import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import * as JobAnalysisSelectors from './job-analysis.selectors';
import { CrossReferencePopUp, ImportCrossReferencePopup } from '@hcworkspace/sxui/job-analysis/model';

@Injectable()
export class JobAnalysisFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isCrossReferencePopUpVisible$ = this.store.select(JobAnalysisSelectors.iscrossReferencePopUpVisible);
  crossReferencePopUpData$ = this.store.select(JobAnalysisSelectors.getCrossReferenceData);
  isImportCrossReferencePopUpVisible$ = this.store.select(JobAnalysisSelectors.isImportCrossReferencePopUpVisible);
  importcrossReferencePopUpData$ = this.store.select(JobAnalysisSelectors.getImportCrossReferenceData);
  jobs$ = this.store.select(JobAnalysisSelectors.getJobsByPriceRequestId);
  getJobsByPriceRequestIdErrorMessage$ = this.store.select(JobAnalysisSelectors.getJobsByPriceRequestIdErrorMessage);
  getSelectedPriceRequestId$ = this.store.select(JobAnalysisSelectors.getSelectedPriceRequestId);

  constructor(private readonly store: Store) {}

  openCrossReferencePopUp = (crossReferencePopUp: CrossReferencePopUp) =>
    this.store.dispatch(JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp }));
  closeCrossReferencePopUp = (crossReferencePopUp: CrossReferencePopUp) =>
    this.store.dispatch(JobAnalysisActions.closeCrossReferencePopUp({ crossReferencePopUp }));
  openImportCrossReferenceFilePopUp = (importCrossReferencePopUp: ImportCrossReferencePopup) =>
    this.store.dispatch(JobAnalysisActions.openImportCrossReferencePopUp({ importCrossReferencePopUp }));
  closeImportCrossReferenceFilePopUp = (importCrossReferencePopUp: ImportCrossReferencePopup) =>
    this.store.dispatch(JobAnalysisActions.closeImportCrossReferencePopUp({ importCrossReferencePopUp }));

  getJobsByPriceRequestId(skip: number): void {
    this.store.dispatch(JobAnalysisActions.loadJobsByPriceRequestId({ skip }));
  }

  setSelectedPriceRequestId(priceRequestId: string): void {
    this.store.dispatch(JobAnalysisActions.setSelectedPriceRequestId({ priceRequestId }));
  }
}
