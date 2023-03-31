import { JobConfigDialog, NewPropertyDialog, NewPropertyValueDialog, AddNewHeaderDialog, JobTransformDialog, ConfirmationDialog, JobConfigReviewDialog, JobConfigReworkDialog, AttributeValueMappingDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { createAction, props } from '@ngrx/store';

export const handleJobImportDialog = createAction('[JobManagement Page] HandleJobImportDialog', props<{ flag: boolean }>());

export const handleAddNewMfrDialog = createAction('[JobManagement Page] HandleAddNewMfrDialog', props<{ flag: boolean }>());

// export const handleJobConfigDialog = createAction('[JobManagement Page] HandleJobConfigDialog', props<{ JobConfigDialog: JobConfigDialog }>());

export const handleAddNewHeaderDialog = createAction('[JobManagement Page] HandleAddNewHeaderDialog', props<{ AddNewHeaderDialog: AddNewHeaderDialog }>());

export const handleAddNewPropertyDialog = createAction('[JobManagement Page] HandleAddNewPropertyDialog', props<{ NewPropertyDialog: NewPropertyDialog }>());

export const handleAddNewPropertyValueDialog = createAction('[JobManagement Page] HandleAddNewPropertyValueDialog', props<{ NewPropertyValueDialog: NewPropertyValueDialog }>());

// export const handleJobTransformDialog = createAction('[JobManagement Page] HandleJobTransformDialog', props<{ JobTransformDialog: JobTransformDialog }>());

export const handleConfirmationDialog = createAction('[JobManagement Page] HandleConfirmationDialog', props<{ ConfirmationDialog: ConfirmationDialog }>());

// export const handleJobConfigReviewDialog = createAction('[JobManagement Page] HandleJobConfigReviewDialog', props<{ JobConfigReviewDialog: JobConfigReviewDialog }>());

// export const handleJobConfigReworkDialog = createAction('[JobManagement Page] HandleJobConfigReworkDialog', props<{ JobConfigReworkDialog: JobConfigReworkDialog }>());

//export const handleAttributeValueMappingDialog = createAction('[JobManagement Page] HandleAttributeValueMapping', props<{ AttributeValueMappingDialog: AttributeValueMappingDialog }>());