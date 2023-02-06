import { createAction, props } from '@ngrx/store';

export const handleJobImportDialog = createAction('[JobManagement Page] HandleJobImportDialog', props<{ flag: boolean }>());

export const handleAddNewMfrDialog = createAction('[JobManagement Page] HandleAddNewMfrDialog', props<{ flag: boolean }>());



