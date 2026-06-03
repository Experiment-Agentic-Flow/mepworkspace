import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FILE_GENERATION_FEATURE_KEY, FileGenerationState, fileGenerationAdapter } from './file-generation.reducer';

export const selectFileGenerationState = createFeatureSelector<FileGenerationState>(FILE_GENERATION_FEATURE_KEY);

const { selectAll, selectEntities } = fileGenerationAdapter.getSelectors();

export const selectFileGenerationLoaded = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.loaded
);

export const selectFileGenerationError = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.error
);

export const selectAllFileGeneration = createSelector(selectFileGenerationState, (state: FileGenerationState) =>
  selectAll(state)
);

export const selectFileGenerationEntities = createSelector(selectFileGenerationState, (state: FileGenerationState) =>
  selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.selectedId
);

export const selectEntity = createSelector(selectFileGenerationEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);

export const selectExports = createSelector(selectFileGenerationState, (state: FileGenerationState) => state.exports);

export const selectCreatedExportId = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.createdExportId
);

export const selectCreateExportError = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.createExportError
);

export const selectMergedExportId = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.mergedExportId
);

export const selectIsDownloading = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.isDownloading
);

export const selectIsFailedToDownloadFile = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.isFailedToDownloadFile
);

export const selectDownloadingFileName = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.downloadingFileName
);

export const selectPublicationTypes = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.publicationTypes
);

export const selectManufacturers = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.manufacturers
);

export const selectFormats = createSelector(selectFileGenerationState, (state: FileGenerationState) => state.formats);

export const selectFieldSets = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.fieldSets
);

export const selectDeletedExportFileName = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.deletedExportFileName
);

export const selectLastProcessedExport = createSelector(
  selectFileGenerationState,
  (state: FileGenerationState) => state.lastProcessedExport
);
