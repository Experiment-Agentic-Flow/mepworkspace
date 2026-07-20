import { createAction, props } from '@ngrx/store';
import { UploadsState } from './uploads.reducer';
import { PaginatedFileUploads, PaginatedResultUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';

export const uploadsEffectsInit = createAction('[Uploads] Init');
export const updateUploadsState = createAction('[Uploads] Update State', props<{ restoredState: UploadsState }>());
export const resetState = createAction('[Uploads] Reset Uploads State');

export const uploadFile = createAction('[Uploads] Upload File', props<{ file: File }>());
export const uploadFileSuccess = createAction('[Uploads] Upload File Success');
export const uploadFileFailure = createAction(
  '[Uploads]  Upload File Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const clearFileUploaded = createAction('[Uploads] Clear File Uploaded');

export const uploadResult = createAction(
  '[Uploads] Upload Result File',
  props<{ files: File[]; isTrainingData: boolean }>()
);
export const uploadResultSuccess = createAction('[Uploads] Upload Result File Success');
export const uploadResultFailure = createAction(
  '[Uploads]  Upload Result File Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const loadResultUploads = createAction(
  '[Uploads] Load Result Uploads',
  props<{ pageSize: number; pageNumber: number }>()
);
export const loadResultUploadsSuccess = createAction(
  '[Uploads] Load Result Uploads Success',
  props<{ uploads: PaginatedResultUploads }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadResultUploadsFailure = createAction(
  '[Uploads] Load Result Uploads Failure',
  props<{ errorMessage: any }>()
);
export const clearResultUploads = createAction('[Uploads] Clear Result Uploads');

export const loadFileUploads = createAction(
  '[Uploads] Load File Uploads',
  props<{ pageSize: number; pageNumber: number }>()
);
export const loadFileUploadsSuccess = createAction(
  '[Uploads] Load File Uploads Success',
  props<{ uploads: PaginatedFileUploads }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadFileUploadsFailure = createAction(
  '[Uploads] Load File Uploads Failure',
  props<{ errorMessage: any }>()
);
export const clearFileUploads = createAction('[Uploads] Clear File Uploads');

export const reloadFileUploadsGrid = createAction('[Uploads] Reload File Uploads Grid');
export const resetReloadFileUploads = createAction('[Uploads] Reset Reload File Uploads');

export const reloadResultUploadsGrid = createAction('[Uploads] Reload Result Uploads Grid');
export const resetReloadResultUploads = createAction('[Uploads] Reset Reload Result Uploads');

export const pauseFileUpload = createAction(
  '[Uploads] Pause File',
  props<{ fileUploadId: number; fileName: string }>()
);
export const pauseFileUploadSuccess = createAction('[Uploads] Pause File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const pauseFileUploadFailure = createAction('[Uploads] Pause File Failure', props<{ errorMessage: any }>());

export const resumeFileUpload = createAction('[Uploads] Resume File', props<{ fileUploadId: number }>());
export const resumeFileUploadSuccess = createAction('[Uploads] Resume File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const resumeFileUploadFailure = createAction('[Uploads] Resume File Failure', props<{ errorMessage: any }>());

export const cancelFileUpload = createAction(
  '[Uploads] Cancel File',
  props<{ fileUploadId: number; fileName: string }>()
);
export const cancelFileUploadSuccess = createAction('[Uploads] Cancel File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cancelFileUploadFailure = createAction('[Uploads] Cancel File Failure', props<{ errorMessage: any }>());

export const cancelResultUpload = createAction(
  '[Uploads] Cancel Result',
  props<{ resultUploadId: number; fileName: string }>()
);
export const cancelResultUploadSuccess = createAction('[Uploads] Cancel Result Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cancelResultUploadFailure = createAction(
  '[Uploads] Cancel Result Failure',
  props<{ errorMessage: any }>()
);

export const selectedResultUploadIds = createAction(
  '[Uploads] Select Result Uploads',
  props<{ resultUploadIds: string[] }>()
);
export const clearSelectedResultUploads = createAction('[Uploads] Clear Selected Result Uploads');

export const generateAnalyticsReport = createAction(
  '[Uploads] Generate Analytics Report',
  props<{ resultUploadIds: string[] }>()
);
export const generateAnalyticsReportSuccess = createAction(
  '[Uploads] Generate Analytics Report Success',
  props<{ downloadUrl: string }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const generateAnalyticsReportFailure = createAction(
  '[Uploads] Generate Analytics Report Failure',
  props<{ errorMessage: any }>()
);

export const clearAnalyticsReportDownloadUrl = createAction('[Uploads] Clear Analytics Report Download URL');

export const deleteFromTrainingData = createAction(
  '[Uploads] Delete From Training Data',
  props<{ reportId: number; reportName: string }>()
);
export const deleteFromTrainingDataSuccess = createAction('[Uploads] Delete From Training Data Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const deleteFromTrainingDataFailure = createAction(
  '[Uploads] Delete From Training Data Failure',
  props<{ errorMessage: any }>()
);
