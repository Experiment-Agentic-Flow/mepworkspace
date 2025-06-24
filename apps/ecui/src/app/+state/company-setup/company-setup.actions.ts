import { createAction } from '@ngrx/store';

export const importInProgress = createAction('[Company Setup] Import In Progress');
export const importCompleted = createAction('[Company Setup] Import Completed');
export const pollImportStatus = createAction('[Company Setup] Poll Import Status');
