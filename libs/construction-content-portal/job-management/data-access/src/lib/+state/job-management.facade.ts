import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';
import * as JobManagementSelectors from './job-management.selectors';
import { JobConfigurationModel, JobConfigDialog, NewPropertyDialog, JobTransformDialog } from '@hcworkspace/construction-content-portal/job-management/model'

@Injectable()
export class JobManagementFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isJobImportDialogVisible$ = this.store.select(JobManagementSelectors.isJobImportDialogVisible);
  isAddNewMfrDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewMfrDialogVisible);
  isJobConfigDialogVisible$ = this.store.select(JobManagementSelectors.isJobConfigDialogVisible);
  isAddNewHeaderDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewHeaderDialogVisible);
  addNewHeader$ = this.store.select(JobManagementSelectors.addNewHeaderObj);
  isAddNewPropertyDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewPropertyDialogVisible);
  isJobTransformDialogVisible$ = this.store.select(JobManagementSelectors.isJobTransformDialogVisible);
  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */

  handleJobImportDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleJobImportDialog({flag}));
  handleAddNewMfrDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleAddNewMfrDialog({flag}));
  handleJobConfigDialog = (JobConfigDialog : JobConfigDialog) => this.store.dispatch(JobManagementActions.handleJobConfigDialog({JobConfigDialog}));
  handleAddNewHeaderDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleAddNewHeaderDialog({flag}));
  handleAddNewHeader = (AddNewHeader: JobConfigurationModel) => this.store.dispatch(JobManagementActions.addNewHeader({AddNewHeader}));
  handleAddNewPropertyDialog = (NewPropertyDialog : NewPropertyDialog) => this.store.dispatch(JobManagementActions.handleAddNewPropertyDialog({NewPropertyDialog}));
  handleJobTransformDialog = (JobTransformDialog : JobTransformDialog) => this.store.dispatch(JobManagementActions.handleJobTransformDialog({JobTransformDialog}));
}
