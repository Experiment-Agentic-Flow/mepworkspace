import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';
import * as JobManagementSelectors from './job-management.selectors';
import {
  JobConfigDialog,
  NewPropertyDialog,
  NewPropertyValueDialog,
  AddNewHeaderDialog,
  JobTransformDialog,
  ConfirmationDialog,
  JobConfigReviewDialog,
  JobConfigReworkDialog,
  AttributeValueMappingDialog,
} from '@hcworkspace/construction-content-portal/job-management/model';

@Injectable()
export class JobManagementFacade {
  /**
   * Combine pieces of state using createSelector,
   * and expose them as observables through the facade.
   */
  isJobImportDialogVisible$ = this.store.select(JobManagementSelectors.isJobImportDialogVisible);
  isAddNewMfrDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewMfrDialogVisible);
  //isJobConfigDialogVisible$ = this.store.select(JobManagementSelectors.isJobConfigDialogVisible);
  isAddNewHeaderDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewHeaderDialogVisible);
  isAddNewPropertyDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewPropertyDialogVisible);
  isAddNewPropertyValueDialogVisible$ = this.store.select(JobManagementSelectors.isAddNewPropertyValueDialogVisible);
  // isJobTransformDialogVisible$ = this.store.select(JobManagementSelectors.isJobTransformDialogVisible);
  isConfirmationDialogVisible$ = this.store.select(JobManagementSelectors.isConfirmationDialogVisible);
  // isJobConfigReviewDialogVisible$ = this.store.select(JobManagementSelectors.isJobConfigReviewDialogVisible);
  // isJobConfigReworkDialogVisible$ = this.store.select(JobManagementSelectors.isJobConfigReworkDialogVisible);
  // isAttributeValueMappingDialogVisible$ = this.store.select(JobManagementSelectors.isAttributeValueMappingDialogVisible);
  constructor(private readonly store: Store) {}

  /**
   * Use the initialization action to perform one
   * or more tasks in your Effects.
   */

  handleJobImportDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleJobImportDialog({flag}));
  handleAddNewMfrDialog = (flag : boolean) => this.store.dispatch(JobManagementActions.handleAddNewMfrDialog({flag}));
  // handleJobConfigDialog = (JobConfigDialog : JobConfigDialog) => this.store.dispatch(JobManagementActions.handleJobConfigDialog({JobConfigDialog}));
  handleAddNewHeaderDialog = (AddNewHeaderDialog : AddNewHeaderDialog) => this.store.dispatch(JobManagementActions.handleAddNewHeaderDialog({AddNewHeaderDialog}));
  handleAddNewPropertyDialog = (NewPropertyDialog : NewPropertyDialog) => this.store.dispatch(JobManagementActions.handleAddNewPropertyDialog({NewPropertyDialog}));
  handleAddNewPropertyValueDialog = (NewPropertyValueDialog : NewPropertyValueDialog) => this.store.dispatch(JobManagementActions.handleAddNewPropertyValueDialog({NewPropertyValueDialog}));
  // handleJobTransformDialog = (JobTransformDialog : JobTransformDialog) => this.store.dispatch(JobManagementActions.handleJobTransformDialog({JobTransformDialog}));
  handleConfirmationDialog = (ConfirmationDialog : ConfirmationDialog) => this.store.dispatch(JobManagementActions.handleConfirmationDialog({ConfirmationDialog}));
  // handleJobConfigReviewDialog = (JobConfigReviewDialog : JobConfigReviewDialog) => this.store.dispatch(JobManagementActions.handleJobConfigReviewDialog({JobConfigReviewDialog}));
  // handleJobConfigReworkDialog = (JobConfigReworkDialog : JobConfigReworkDialog) => this.store.dispatch(JobManagementActions.handleJobConfigReworkDialog({JobConfigReworkDialog}));
  // handleAttributeValueMappingDialog = (AttributeValueMappingDialog: AttributeValueMappingDialog) => this.store.dispatch(JobManagementActions.handleAttributeValueMappingDialog({AttributeValueMappingDialog}))
}
