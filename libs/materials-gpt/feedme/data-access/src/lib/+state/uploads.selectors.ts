import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';

// Lookup the 'Uploads' feature state managed by NgRx
export const getUploadsState = createFeatureSelector<UploadsState>(UPLOADS_FEATURE_KEY);

export const getAreFilesUploading = createSelector(getUploadsState, (state) => state.areFilesUploading);
export const getAreFilesUploaded = createSelector(getUploadsState, (state) => state.areFilesUploaded);
export const getLastLoadedAt = createSelector(getUploadsState, (state) => state.lastLoadedAt);
export const getUploadingFileNames = createSelector(getUploadsState, (state) => state.uploadingFileNames);
export const getSuccessfulUploadsFileNames = createSelector(
  getUploadsState,
  (state) => state.successfulUploadsFileNames
);
export const getFailedUploadsFileNames = createSelector(getUploadsState, (state) => state.failedUploadsFileNames);
export const getFileUploads = createSelector(getUploadsState, (state) => state.fileUploads);
export const getReloadFileUploadsGrid = createSelector(getUploadsState, (state) => state.reloadFileUploadsGrid);
export const getFailedToLoadUploads = createSelector(getUploadsState, (state) => state.failedToLoadUploads);
export const getFailedToUploadFiles = createSelector(getUploadsState, (state) => state.failedToUploadFiles);
export const getIsDeleted = createSelector(getUploadsState, (state) => state.isDeleted);
export const getSelectedFileName = createSelector(getUploadsState, (state) => state.selectedFileName);
export const getCatalogSuppliers = createSelector(getUploadsState, (state) => state.catalogSuppliers);
export const getToggleUploadsGridSearch = createSelector(getUploadsState, (state) => state.toggleUploadsGridSearch);
export const getPreviewFile = createSelector(getUploadsState, (state) => state.previewFile);
export const getIsDownloading = createSelector(getUploadsState, (state) => state.isDownloading);
export const getFailedToDownloadFile = createSelector(getUploadsState, (state) => state.failedToDownloadFile);
export const getFailedToPreviewFile = createSelector(getUploadsState, (state) => state.failedToPreviewFile);

export const uploadsQuery = {
  getAreFilesUploading,
  getLastLoadedAt,
  getUploadingFileNames,
  getSuccessfulUploadsFileNames,
  getFailedUploadsFileNames,
  getFileUploads,
  getAreFilesUploaded,
  getReloadFileUploadsGrid,
  getFailedToLoadUploads,
  getFailedToUploadFiles,
  getIsDeleted,
  getSelectedFileName,
  getCatalogSuppliers,
  getToggleUploadsGridSearch,
  getPreviewFile,
  getIsDownloading,
  getFailedToDownloadFile,
  getFailedToPreviewFile,
};
