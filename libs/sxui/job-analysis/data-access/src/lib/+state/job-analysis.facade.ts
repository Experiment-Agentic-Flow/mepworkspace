import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as JobAnalysisActions from './job-analysis.actions';
import * as JobAnalysisFeature from './job-analysis.reducer';
import * as JobAnalysisSelectors from './job-analysis.selectors';

@Injectable()
export class JobAnalysisFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  loaded$ = this.store.pipe(select(JobAnalysisSelectors.getJobAnalysisLoaded));
  allJobAnalysis$ = this.store.pipe(select(JobAnalysisSelectors.getAllJobAnalysis));
  selectedJobAnalysis$ = this.store.pipe(select(JobAnalysisSelectors.getSelected));

  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(JobAnalysisActions.initJobAnalysis());
  }
}
