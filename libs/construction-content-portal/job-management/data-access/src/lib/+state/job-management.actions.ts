import { JobConfigDialog, NewPropertyDialog, AddNewHeaderDialog, JobTransformDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { createAction, props } from '@ngrx/store';

export const handleJobImportDialog = createAction('[JobManagement Page] HandleJobImportDialog', props<{ flag: boolean }>());

export const handleAddNewMfrDialog = createAction('[JobManagement Page] HandleAddNewMfrDialog', props<{ flag: boolean }>());

export const handleJobConfigDialog = createAction('[JobManagement Page] HandleJobConfigDialog', props<{ JobConfigDialog: JobConfigDialog }>());

export const handleAddNewHeaderDialog = createAction('[JobManagement Page] HandleAddNewHeaderDialog', props<{ AddNewHeaderDialog: AddNewHeaderDialog }>());

export const handleAddNewPropertyDialog = createAction('[JobManagement Page] HandleAddNewPropertyDialog', props<{ NewPropertyDialog: NewPropertyDialog }>());

export const handleJobTransformDialog = createAction('[JobManagement Page] HandleJobTransformDialog', props<{ JobTransformDialog: JobTransformDialog }>());

export const handleCancelActionDialog = createAction('[JobManagement Page] HandleCancelActionDialog', props<{ flag: boolean }>());
