import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';

// Lookup the 'Uploads' feature state managed by NgRx
export const getUploadsState = createFeatureSelector<UploadsState>(UPLOADS_FEATURE_KEY);

export const getIsFileUploading = createSelector(getUploadsState, (state) => state.isFileUploading);
export const getIsFileUploaded = createSelector(getUploadsState, (state) => state.isFileUploaded);
export const getLastLoadedAt = createSelector(getUploadsState, (state) => state.lastLoadedAt);
export const getUploadedFileName = createSelector(getUploadsState, (state) => state.uploadingFileName);
export const getFileUploads = createSelector(getUploadsState, (state) => state.fileUploads);
export const getReloadFileUploadsGrid = createSelector(getUploadsState, (state) => state.reloadFileUploadsGrid);
export const getFailedToLoadUploads = createSelector(getUploadsState, (state) => state.failedToLoadUploads);
export const getFailedToUploadFile = createSelector(getUploadsState, (state) => state.failedToUploadFile);
export const getIsDeleted = createSelector(getUploadsState, (state) => state.isDeleted);

export const uploadsQuery = {
  getIsFileUploading,
  getLastLoadedAt,
  getUploadedFileName,
  getFileUploads,
  getIsFileUploaded,
  getReloadFileUploadsGrid,
  getFailedToLoadUploads,
  getFailedToUploadFile,
  getIsDeleted,
};
