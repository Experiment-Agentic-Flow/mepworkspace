import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';
import * as JobManagementSelectors from './job-management.selectors';
import {
  NewPropertyDialog,
  NewPropertyValueDialog,
  AddNewHeaderDialog,
  ConfirmationDialog,
} from '@hcworkspace/construction-content-portal/job-management/model';

@Injectable()
export class JobManagementFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isJobImportDialogVisible$ = this.store.select(JobManagementSelectors.isJobImportDialogVisible);
  isAddNewMfrDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewMfrDialogVisible);
  isAddNewHeaderDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewHeaderDialogVisible);
  isAddNewPropertyDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewPropertyDialogVisible);
  isAddNewPropertyValueDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewPropertyValueDialogVisible);
  isConfirmationDialogVisible$ = this.store.select(JobManagementSelectors.isConfirmationDialogVisible);
  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */

  handleJobImportDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleJobImportDialog({flag}));
  handleAddNewMfrDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleAddNewMfrDialog({flag}));
  handleAddNewHeaderDialog = (AddNewHeaderDialog : AddNewHeaderDialog) => this.store.dispatch(JobManagementActions.handleAddNewHeaderDialog({AddNewHeaderDialog}));
  handleAddNewPropertyDialog = (NewPropertyDialog : NewPropertyDialog) => this.store.dispatch(JobManagementActions.handleAddNewPropertyDialog({NewPropertyDialog}));
  handleAddNewPropertyValueDialog = (NewPropertyValueDialog : NewPropertyValueDialog) => this.store.dispatch(JobManagementActions.handleAddNewPropertyValueDialog({NewPropertyValueDialog}));
  handleConfirmationDialog = (ConfirmationDialog : ConfirmationDialog) => this.store.dispatch(JobManagementActions.handleConfirmationDialog({ConfirmationDialog}));
}
