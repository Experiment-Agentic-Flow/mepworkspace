import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UPLOADS_FEATURE_KEY, UploadsState } from './uploads.reducer';

// Lookup the 'Uploads' feature state managed by NgRx
export const getUploadsState = createFeatureSelector<UploadsState>(UPLOADS_FEATURE_KEY);

export const getIsFileUploading = createSelector(getUploadsState, (state) => state.isFileUploading);
export const getIsFileUploaded = createSelector(getUploadsState, (state) => state.isFileUploaded);
export const getLastLoadedAt = createSelector(getUploadsState, (state) => state.lastLoadedAt);
export const getSelectedFileName = createSelector(getUploadsState, (state) => state.selectedFileName);
export const getFileUploads = createSelector(getUploadsState, (state) => state.fileUploads);
export const getResultUploads = createSelector(getUploadsState, (state) => state.resultUploads);
export const getReloadFileUploadsGrid = createSelector(getUploadsState, (state) => state.reloadFileUploadsGrid);
export const getReloadResultUploadsGrid = createSelector(getUploadsState, (state) => state.reloadResultUploadsGrid);
export const getFailedToLoadUploads = createSelector(getUploadsState, (state) => state.failedToLoadUploads);
export const getFailedToUploadFile = createSelector(getUploadsState, (state) => state.failedToUploadFile);
export const getIsResumed = createSelector(getUploadsState, (state) => state.isResumed);
export const getIsPaused = createSelector(getUploadsState, (state) => state.isPaused);
export const getIsCancelled = createSelector(getUploadsState, (state) => state.isCancelled);
export const getSelectedResultUploadIds = createSelector(getUploadsState, (state) => state.selectedResultUploadIds);
export const getAnalyticsDownloadUrl = createSelector(getUploadsState, (state) => state.analyticsDownloadUrl);
export const getAnalyticsGeneratingInProgress = createSelector(
  getUploadsState,
  (state) => state.analyticsGeneratingInProgress
);
export const getSelectionCleared = createSelector(getUploadsState, (state) => state.selectionCleared);
export const getIsDeletedFromTrainingData = createSelector(getUploadsState, (state) => state.isDeletedFromTrainingData);
export const getIsDeletedFromTrainingDataFailed = createSelector(
  getUploadsState,
  (state) => state.isDeletedFromTrainingDataFailed
);

export const uploadsQuery = {
  getIsFileUploading,
  getLastLoadedAt,
  getSelectedFileName,
  getFileUploads,
  getResultUploads,
  getIsFileUploaded,
  getReloadFileUploadsGrid,
  getReloadResultUploadsGrid,
  getFailedToLoadUploads,
  getFailedToUploadFile,
  getIsResumed,
  getIsPaused,
  getIsCancelled,
  getSelectedResultUploadIds,
  getAnalyticsDownloadUrl,
  getAnalyticsGeneratingInProgress,
  getSelectionCleared,
  getIsDeletedFromTrainingData,
  getIsDeletedFromTrainingDataFailed,
};
