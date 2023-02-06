import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import * as JobManagementActions from './job-management.actions';
import * as JobManagementSelectors from './job-management.selectors';

@Injectable()
export class JobManagementFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isJobImportDialogVisible$ = this.store.select(JobManagementSelectors.isJobImportDialogVisible);
  isAddNewMfrDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewMfrDialogVisible);

  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */

  handleJobImportDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleJobImportDialog({flag}));
  handleAddNewMfrDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleAddNewMfrDialog({flag}));

}
