import { Injectable } from '@angular/core';
import { select, Store, Action } from '@ngrx/store';

import * as ProjectActions from './project.actions';
import * as ProjectFeature from './project.reducer';
import * as ProjectSelectors from './project.selectors';

@Injectable()
export class ProjectFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  fetchedProjectId$ = this.store.pipe(select(ProjectSelectors.fetchedProjectId));
  fetchedNetworkCalculations$ = this.store.pipe(select(ProjectSelectors.fetchedNetworkCalculations));
  fetchedProject$ = this.store.pipe(select(ProjectSelectors.fetchedProject));
  fetchedMyProjects$ = this.store.pipe(select(ProjectSelectors.fetchedMyProjects));
  isLoaded$ = this.store.pipe(select(ProjectSelectors.isLoaded));
  isCalcsLoaded$ = this.store.pipe(select(ProjectSelectors.isCalcsLoaded));
  isRefreshed$ = this.store.pipe(select(ProjectSelectors.isRefreshed));
  createdProject$ = this.store.pipe(select(ProjectSelectors.createdProject));

  errorMessage = this.store.selectSignal(ProjectSelectors.selectErrorMessage);

  constructor(private readonly store: Store) {
    this.init();
  }

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */
  init() {
    this.store.dispatch(ProjectActions.initPage());
  }
}
