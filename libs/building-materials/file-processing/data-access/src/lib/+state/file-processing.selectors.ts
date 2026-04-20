import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FILE_PROCESSING_FEATURE_KEY, FileProcessingState, fileProcessingAdapter } from './file-processing.reducer';

export const selectFileProcessingState = createFeatureSelector<FileProcessingState>(FILE_PROCESSING_FEATURE_KEY);

const { selectAll, selectEntities } = fileProcessingAdapter.getSelectors();

export const selectFileProcessingLoaded = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.loaded
);

export const selectFileProcessingError = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.error
);

export const selectAllFileProcessing = createSelector(selectFileProcessingState, (state: FileProcessingState) =>
  selectAll(state)
);

export const selectFileProcessingEntities = createSelector(selectFileProcessingState, (state: FileProcessingState) =>
  selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.selectedId
);

export const selectEntity = createSelector(selectFileProcessingEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);

export const selectUploadFileStatus = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadFileStatus
);

export const selectUploadFileError = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadFileError
);

export const selectManufacturers = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.manufacturers
);

export const selectFileProcessingJobs = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.fileProcessingJobs
);

export const selectUploadedFileId = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadedFileId
);

export const selectTargetFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.targetFields
);

export const selectSuggestedTargetFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.suggestedTargetFields
);

export const selectFileMapping = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.fileMapping
);

export const selectMappingStatusCounts = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.mappingStatusCounts
);
