import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';

import {
  CreateExportError,
  Export,
  ExportFileStatus,
  FieldSet,
  FileGenerationEntity,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import * as FileGenerationActions from './file-generation.actions';

export const FILE_GENERATION_FEATURE_KEY = 'fileGeneration';

export interface FileGenerationState extends EntityState<FileGenerationEntity> {
  selectedId?: string | number;
  loaded: boolean;
  error?: string | null;
  exports: Export[];
  createExportError?: CreateExportError | null;
  publicationTypes: PublicationType[] | null;
  manufacturers: Manufacturer[] | null;
  formats: Format[] | null;
  fieldSets: FieldSet[] | null;
  createdExportId: string | null;
  mergedExportId: string | null;
  isDownloading: boolean;
  isFailedToDownloadFile: boolean;
  downloadingFileName: string | null;
  deletedExportFileName: string | null;
  lastProcessedExport: Export | null;
}

export interface FileGenerationPartialState {
  readonly [FILE_GENERATION_FEATURE_KEY]: FileGenerationState;
}

export const fileGenerationAdapter: EntityAdapter<FileGenerationEntity> = createEntityAdapter<FileGenerationEntity>();

export const initialFileGenerationState: FileGenerationState = fileGenerationAdapter.getInitialState({
  loaded: false,
  exports: null,
  createExportError: null,
  publicationTypes: null,
  manufacturers: null,
  formats: null,
  fieldSets: null,
  createdExportId: null,
  mergedExportId: null,
  deletedExportFileName: null,
  isDownloading: false,
  isFailedToDownloadFile: false,
  downloadingFileName: null,
  lastProcessedExport: null,
});

const reducer = createReducer(
  initialFileGenerationState,
  on(FileGenerationActions.fileGenerationInit, (state) => ({ ...state, loaded: false, error: null })),
  on(FileGenerationActions.loadFileGenerationSuccess, (state, { fileGeneration }) => ({
    ...fileGenerationAdapter.setAll(fileGeneration, state),
    loaded: true,
  })),
  on(FileGenerationActions.loadFileGenerationFailure, (state, { error }) => ({ ...state, error, loaded: false })),
  on(FileGenerationActions.updateFileGenerationState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(FileGenerationActions.resetState, (state) => ({ ...initialFileGenerationState })),

  on(FileGenerationActions.loadExports, (state) => ({
    ...state,
    exports: null,
    lastProcessedExport: null,
    deletedExportFileName: null,
    isFailedToDownloadFile: false,
  })),
  on(FileGenerationActions.loadExportsSuccess, (state, { exports }) => {
    const lastCreatedExport = exports?.find((item) => item.id === state.createdExportId);
    const isСompleted = ![ExportFileStatus.InProgress, ExportFileStatus.MergeInProgress].includes(
      lastCreatedExport?.status as ExportFileStatus
    );
    return {
      ...state,
      lastProcessedExport: lastCreatedExport && !isСompleted ? lastCreatedExport : null,
      exports,
    };
  }),
  on(FileGenerationActions.loadExportsFailure, (state, { error }) => ({
    ...state,
    exports: [],
    error,
  })),

  on(FileGenerationActions.loadExportSuccess, (state, { export: exportData }) => {
    const previousExport = state.exports?.find((item) => item.id === exportData.id);
    const isPreviousInProgress = [ExportFileStatus.InProgress, ExportFileStatus.MergeInProgress].includes(
      previousExport?.status as ExportFileStatus
    );
    const isCurrentCompleted = ![ExportFileStatus.InProgress, ExportFileStatus.MergeInProgress].includes(
      exportData.status as ExportFileStatus
    );
    const becameCompleted = isPreviousInProgress && isCurrentCompleted;

    return {
      ...state,
      lastProcessedExport: becameCompleted ? exportData : state.lastProcessedExport,
      exports: state.exports?.map((item) => (item.id === exportData.id ? exportData : item)),
    };
  }),
  on(FileGenerationActions.loadExportFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(FileGenerationActions.createExport, (state) => ({
    ...state,
    createdExportId: null,
    createExportError: null,
  })),
  on(FileGenerationActions.createExportSuccess, (state, { response }) => ({
    ...state,
    createdExportId: response.exportId,
  })),
  on(FileGenerationActions.createExportFailure, (state, { error }) => ({
    ...state,
    createdExportId: null,
    createExportError: error,
  })),

  on(FileGenerationActions.resetCreateExportError, (state) => ({
    ...state,
    createExportError: null,
  })),

  on(FileGenerationActions.deleteExport, (state) => ({
    ...state,
    deletedExportFileName: null,
    error: null,
  })),
  on(FileGenerationActions.deleteExportSuccess, (state, { exportId }) => ({
    ...state,
    deletedExportFileName: state.exports?.find((exportItem) => exportItem.id === exportId)?.fileName ?? null,
    exports: state.exports?.filter((exportItem) => exportItem.id !== exportId),
  })),
  on(FileGenerationActions.deleteExportFailure, (state, { error }) => ({
    ...state,
    deletedExportFileName: null,
    error,
  })),

  on(FileGenerationActions.downloadFile, (state, { exportId, fileName }) => {
    return {
      ...state,
      isDownloading: true,
      downloadingFileName: fileName,
      isFailedToDownloadFile: false,
    };
  }),
  on(FileGenerationActions.downloadFileFailure, (state, { error }) => {
    return {
      ...state,
      isDownloading: false,
      isFailedToDownloadFile: true,
      downloadingFileName: state.downloadingFileName,
      error,
    };
  }),
  on(FileGenerationActions.downloadFileSuccess, (state) => {
    return {
      ...state,
      isDownloading: false,
      isFailedToDownloadFile: false,
      downloadingFileName: null,
    };
  }),

  on(FileGenerationActions.mergeExport, (state) => ({
    ...state,
    mergedExportId: null,
    error: null,
  })),
  on(FileGenerationActions.mergeExportSuccess, (state, { response }) => {
    let lastProcessedExport: Export;

    return {
      ...state,
      mergedExportId: response.id,
      exports: state.exports?.map((item) => {
        if (item.id === response.id) {
          lastProcessedExport = { ...item, status: ExportFileStatus.MergeInProgress };
          return lastProcessedExport;
        }
        return item;
      }),
      lastProcessedExport,
    };
  }),
  on(FileGenerationActions.mergeExportFailure, (state, { error }) => ({
    ...state,
    mergedExportId: null,
    error,
  })),

  on(FileGenerationActions.loadPublicationTypes, (state) => ({
    ...state,
    publicationTypes: null,
  })),
  on(FileGenerationActions.loadPublicationTypesSuccess, (state, { publicationTypes }) => ({
    ...state,
    publicationTypes,
  })),
  on(FileGenerationActions.loadPublicationTypesFailure, (state, { error }) => ({
    ...state,
    publicationTypes: [],
    error,
  })),

  on(FileGenerationActions.loadManufacturers, (state) => ({
    ...state,
    manufacturers: null,
  })),
  on(FileGenerationActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers,
  })),
  on(FileGenerationActions.loadManufacturersFailure, (state, { error }) => ({
    ...state,
    manufacturers: [],
    error,
  })),

  on(FileGenerationActions.loadFormats, (state) => ({
    ...state,
    formats: null,
  })),
  on(FileGenerationActions.loadFormatsSuccess, (state, { formats }) => ({
    ...state,
    formats,
  })),
  on(FileGenerationActions.loadFormatsFailure, (state, { error }) => ({
    ...state,
    formats: [],
    error,
  })),

  on(FileGenerationActions.loadFieldSets, (state) => ({
    ...state,
    fieldSets: null,
  })),
  on(FileGenerationActions.loadFieldSetsSuccess, (state, { fieldSets }) => ({
    ...state,
    fieldSets,
  })),
  on(FileGenerationActions.loadFieldSetsFailure, (state, { error }) => ({
    ...state,
    fieldSets: [],
    error,
  }))
);

export function fileGenerationReducer(state: FileGenerationState | undefined, action: Action) {
  return reducer(state, action);
}
