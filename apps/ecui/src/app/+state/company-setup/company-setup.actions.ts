import { createAction } from '@ngrx/store';

export const importInProgress = createAction('[Company Setup] Import In Progress');
export const importCompleted = createAction('[Company Setup] Import Completed');
export const costLibraryImportCompleted = createAction('[Company Setup] Cost Library Import Completed');
export const unitsImportCompleted = createAction('[Company Setup] Units Import Completed');
export const pollImportStatus = createAction('[Company Setup] Poll Import Status'); // Generic action for backward compatibility
export const pollImportStatusCostLibrary = createAction('[Company Setup] Poll Import Status Cost Library');
export const pollImportStatusUnits = createAction('[Company Setup] Poll Import Status Units');
