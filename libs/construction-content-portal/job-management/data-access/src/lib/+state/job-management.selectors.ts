import { createFeatureSelector, createSelector } from '@ngrx/store';
import { JOB_MANAGEMENT_FEATURE_KEY, JobManagementState } from './job-management.reducer';

// Lookup the 'JobManagement' feature state managed by NgRx
export const getJobManagementState = createFeatureSelector<JobManagementState>(JOB_MANAGEMENT_FEATURE_KEY);

export const isJobImportDialogVisible = createSelector(getJobManagementState, (state) => state.jobImportDialogFlag);

export const isAddNewMfrDialogVisible = createSelector(getJobManagementState, (state) => state.addNewMfrDialogFlag);

export const isAddNewHeaderDialogVisible = createSelector(getJobManagementState, (state) => state.addNewHeaderDialog);

export const isAddNewPropertyDialogVisible = createSelector(getJobManagementState, (state) => state.addNewPropertyDialog);

export const isAddNewPropertyValueDialogVisible = createSelector(getJobManagementState, (state) => state.addNewPropertyValueDialog);

export const isConfirmationDialogVisible = createSelector(getJobManagementState, (state) => state.confirmationDialog);