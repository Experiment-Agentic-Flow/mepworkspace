import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import * as JobAnalysisSelectors from './job-analysis.selectors';
import { CrossReferencePopUp } from '@hcworkspace/sxui/job-analysis/model';

@Injectable()
export class JobAnalysisFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isCrossReferencePopupVisible$ = this.store.select(JobAnalysisSelectors.iscrossReferencePopupVisible);
  crossReferencePopupData$ = this.store.select(JobAnalysisSelectors.getCrossReferenceData);

  constructor(private readonly store: Store) { };

  openCrossReferencePopUp = (crossReferencePopUp: CrossReferencePopUp) => this.store.dispatch(JobAnalysisActions.openCrossReferencePopUp({ crossReferencePopUp }));
  closeCrossReferencePopUp = (crossReferencePopUp: CrossReferencePopUp) => this.store.dispatch(JobAnalysisActions.closeCrossReferencePopUp({ crossReferencePopUp }));

}
