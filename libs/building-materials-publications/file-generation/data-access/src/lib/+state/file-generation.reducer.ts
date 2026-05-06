import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { Action, createReducer, on } from '@ngrx/store';

import {
  Export,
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
  publicationTypes: PublicationType[] | null;
  manufacturers: Manufacturer[] | null;
  formats: Format[] | null;
  fieldSets: FieldSet[] | null;
  createdExportId: string | null;
  isDownloading: boolean;
  isFailedToDownloadFile: boolean;
  selectedFileName: string | null;
  deletedExportFileName: string | null;
}

export interface FileGenerationPartialState {
  readonly [FILE_GENERATION_FEATURE_KEY]: FileGenerationState;
}

export const fileGenerationAdapter: EntityAdapter<FileGenerationEntity> = createEntityAdapter<FileGenerationEntity>();

export const initialFileGenerationState: FileGenerationState = fileGenerationAdapter.getInitialState({
  loaded: false,
  exports: null,
  publicationTypes: null,
  manufacturers: null,
  formats: null,
  fieldSets: null,
  createdExportId: null,
  deletedExportFileName: null,
  isDownloading: false,
  isFailedToDownloadFile: false,
  selectedFileName: null,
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
  })),
  on(FileGenerationActions.loadExportsSuccess, (state, { exports }) => ({
    ...state,
    exports,
  })),
  on(FileGenerationActions.loadExportsFailure, (state, { error }) => ({
    ...state,
    exports: [],
    error,
  })),

  on(FileGenerationActions.createExport, (state) => ({
    ...state,
    createdExportId: null,
    error: null,
  })),
  on(FileGenerationActions.createExportSuccess, (state, { response }) => ({
    ...state,
    createdExportId: response.exportId,
  })),
  on(FileGenerationActions.createExportFailure, (state, { error }) => ({
    ...state,
    createdExportId: null,
    error,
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
      selectedFileName: fileName,
      isFailedToDownloadFile: false,
    };
  }),
  on(FileGenerationActions.downloadFileFailure, (state, { error }) => {
    return {
      ...state,
      isDownloading: false,
      isFailedToDownloadFile: true,
      error,
    };
  }),
  on(FileGenerationActions.downloadFileSuccess, (state) => {
    return {
      ...state,
      isDownloading: false,
      isFailedToDownloadFile: false,
    };
  }),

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
