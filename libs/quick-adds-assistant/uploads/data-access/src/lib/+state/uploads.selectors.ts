import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';

// Lookup the 'Uploads' feature state managed by NgRx
export const getUploadsState = createFeatureSelector<UploadsState>(UPLOADS_FEATURE_KEY);

export const getIsCsvUploading = createSelector(getUploadsState, (state) => state.isCsvUploading);
export const getIsCsvUploaded = createSelector(getUploadsState, (state) => state.isCsvUploaded);
export const getLastLoadedAt = createSelector(getUploadsState, (state) => state.lastLoadedAt);
export const getUploadedFileName = createSelector(getUploadsState, (state) => state.uploadingFileName);
export const getUploads = createSelector(getUploadsState, (state) => state.uploads);
export const getReloadUploads = createSelector(getUploadsState, (state) => state.reloadUploads);
export const getFailedToLoadUploads = createSelector(getUploadsState, (state) => state.failedToLoadUploads);
export const getFailedToUploadCSVFile = createSelector(getUploadsState, (state) => state.failedToUploadCSVFile);

export const uploadsQuery = {
  getIsCsvUploading,
  getLastLoadedAt,
  getUploadedFileName,
  getUploads,
  getIsCsvUploaded,
  getReloadUploads,
  getFailedToLoadUploads,
  getFailedToUploadCSVFile,
};
