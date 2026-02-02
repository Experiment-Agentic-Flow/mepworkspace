import { createAction, props } from '@ngrx/store';
import { UploadsState } from './uploads.reducer';
import { CatalogSupplier, Paginated, UploadFile } from '@hcworkspace/materials-gpt/feedme/model';

export const uploadsEffectsInit = createAction('[Uploads] Init');
export const updateUploadsState = createAction('[Uploads] Update State', props<{ restoredState: UploadsState }>());
export const resetState = createAction('[Uploads] Reset Uploads State');

export const uploadFiles = createAction('[Uploads] Upload Files', props<{ files: File[]; documentType: string, catalogSupplierId?: string }>());
export const uploadFilesComplete = createAction(
  '[Uploads] Upload Files Complete',
  props<{ results: { fileName: string; success: boolean }[] }>()
);

export const clearFileUploaded = createAction('[Uploads] Clear File Uploaded');

export const loadFileUploads = createAction(
  '[Uploads] Load File Uploads',
  props<{ pageSize: number; pageNumber: number; sortBy: string; sortDirection: string; searchText?: string, documentTypes?: string }>()
);
export const loadFileUploadsSuccess = createAction(
  '[Uploads] Load File Uploads Success',
  props<{ uploads: Paginated<UploadFile> }>()
);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadFileUploadsFailure = createAction(
  '[Uploads] Load File Uploads Failure',
  props<{ errorMessage: any }>()
);
export const clearFileUploads = createAction('[Uploads] Clear File Uploads');

export const reloadFileUploadsGrid = createAction('[Uploads] Reload File Uploads Grid');
export const resetReloadFileUploads = createAction('[Uploads] Reset Reload File Uploads');

export const deleteFile = createAction('[Uploads] Delete File', props<{ fileId: number; fileName: string }>());
export const deleteFileSuccess = createAction('[Uploads] Delete File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const deleteFileFailure = createAction('[Uploads] Delete File Failure', props<{ errorMessage: any }>());

export const loadCatalogSuppliers = createAction(
  '[Uploads] Load Catalog Suppliers',
  props<{ pageSize: number; pageNumber: number }>()
);
export const loadCatalogSuppliersSuccess = createAction(
  '[Uploads] Load Catalog Suppliers Success',
  props<{ catalogSuppliers: Paginated<CatalogSupplier> }>()
);
export const loadCatalogSuppliersFailure = createAction(
  '[Uploads] Load Catalog Suppliers Failure',
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  props<{ errorMessage: any }>()
);

export const clearCatalogSuppliers = createAction('[Uploads] Clear Catalog Suppliers');

export const toggleUploadsGridSearch = createAction('[Uploads] Toggle Uploads Grid Search');
export const resetUploadsGridSearch = createAction('[Uploads] Reset Uploads Grid Search');

export const downloadFile = createAction('[Uploads] Download File', props<{ fileId: number, fileName: string }>());
export const downloadFileSuccess = createAction('[Uploads] Download File Success');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const downloadFileFailure = createAction('[Uploads] Download File Failure', props<{ errorMessage: any }>());

export const previewFile = createAction('[Uploads] Preview File', props<{ fileId: number }>());
export const previewFileSuccess = createAction('[Uploads] Preview File Success', props<{ fileBytes: ArrayBuffer; }>());
export const previewFileFailure = createAction('[Uploads] Preview File Failure', props<{ errorMessage: any }>());
export const clearPreviewFile = createAction('[Uploads] Clear Preview File');
