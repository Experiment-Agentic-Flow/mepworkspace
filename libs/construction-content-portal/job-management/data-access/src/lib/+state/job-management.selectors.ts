import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_MANAGEMENT_FEATURE_KEY, JobManagementState } from './job-management.reducer';

// Lookup the 'JobManagement' feature state managed by NgRx
export const getJobManagementState = createFeatureSelector<JobManagementState>(JOB_MANAGEMENT_FEATURE_KEY);

export const isJobImportDialogVisible = createSelector(getJobManagementState, (state) => state.jobImportDialogFlag);

export const isAddNewMfrDialogVisible = createSelector(getJobManagementState, (state) => state.addNewMfrDialogFlag);

// export const isJobConfigDialogVisible = createSelector(getJobManagementState, (state) => state.jobConfigDialog);

export const isAddNewHeaderDialogVisible = createSelector(getJobManagementState, (state) => state.addNewHeaderDialog);

export const isAddNewPropertyDialogVisible = createSelector(getJobManagementState, (state) => state.addNewPropertyDialog);

export const isAddNewPropertyValueDialogVisible = createSelector(getJobManagementState, (state) => state.addNewPropertyValueDialog);

// export const isJobTransformDialogVisible = createSelector(getJobManagementState, (state) => state.jobTransformDialog);

export const isConfirmationDialogVisible = createSelector(getJobManagementState, (state) => state.confirmationDialog);

// export const isJobConfigReviewDialogVisible = createSelector(getJobManagementState, (state) => state.jobConfigReviewDialog);

// export const isJobConfigReworkDialogVisible = createSelector(getJobManagementState, (state) => state.jobConfigReworkDialog);

// export const isAttributeValueMappingDialogVisible = createSelector(getJobManagementState, (state) => state.attributeValueMapping);
