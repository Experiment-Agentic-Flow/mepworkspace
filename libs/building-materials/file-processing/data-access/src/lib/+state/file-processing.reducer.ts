import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import {
  FileProcessingEntity,
  FileJob,
  User,
  Manufacturer,
  UploadFileStatus,
  TargetField,
  FileMapping,
  FileCalculation,
  GetComparisonResultsResponse,
  CalculationChangesResponse,
} from '@hcworkspace/building-materials/file-processing/model';

export const FILE_PROCESSING_FEATURE_KEY = 'fileProcessing';

export interface FileProcessingState extends EntityState<FileProcessingEntity> {
  selectedId?: string | number;
  loaded: boolean;
  error?: string | null;
  uploadFileStatus: UploadFileStatus | null;
  uploadFileError: string | null;
  uploadedFileId: string | null;
  manufacturers: Manufacturer[];
  fileProcessingJobs: FileJob[] | null;
  fileProcessingJob: FileJob | null;
  targetFields: TargetField[];
  requiredTargetFields: TargetField[];
  fileMapping: FileMapping | null;
  originalFileMapping: FileMapping | null;
  calculations: FileCalculation[] | null;
  originalCalculations: FileCalculation[] | null;
  addedCalculationRows: FileCalculation[];
  dismissedCalculationFields: string[];
  primaryKeyTargetFields: string[];
  originalPrimaryKeyTargetFields: string[];
  comparisonResults: GetComparisonResultsResponse | null;
  calculationChanges: CalculationChangesResponse | null;
  users: User[];
  formulaValidation: {
    isValidating: boolean;
    isValid: boolean;
    errorMessage: string | null;
  };
}

export interface FileProcessingPartialState {
  readonly [FILE_PROCESSING_FEATURE_KEY]: FileProcessingState;
}

export const fileProcessingAdapter: EntityAdapter<FileProcessingEntity> = createEntityAdapter<FileProcessingEntity>();

export const initialFileProcessingState: FileProcessingState = fileProcessingAdapter.getInitialState({
  loaded: false,
  uploadFileStatus: null,
  uploadFileError: null,
  uploadedFileId: null,
  manufacturers: [],
  fileProcessingJobs: null,
  fileProcessingJob: null,
  targetFields: [],
  requiredTargetFields: [],
  fileMapping: null,
  originalFileMapping: null,
  calculations: null,
  originalCalculations: null,
  addedCalculationRows: [],
  dismissedCalculationFields: [],
  primaryKeyTargetFields: [],
  originalPrimaryKeyTargetFields: [],
  comparisonResults: null,
  calculationChanges: null,
  users: [],
  formulaValidation: {
    isValidating: false,
    isValid: false,
    errorMessage: null,
  },
});

const reducer = createReducer(
  initialFileProcessingState,
  on(FileProcessingActions.loadFileProcessingSuccess, (state, { fileProcessing }) => ({
    ...fileProcessingAdapter.setAll(fileProcessing, state),
    loaded: true,
  })),
  on(FileProcessingActions.loadFileProcessingFailure, (state, { error }) => ({ ...state, error, loaded: false })),
  on(FileProcessingActions.updateFileProcessingState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(FileProcessingActions.resetState, (state) => ({ ...initialFileProcessingState })),
  on(FileProcessingActions.uploadFile, (state) => ({
    ...state,
    uploadFileStatus: UploadFileStatus.Uploading,
    uploadedFileId: null,
    uploadFileError: null,
  })),
  on(FileProcessingActions.uploadFileSuccess, (state, { response }) => ({
    ...state,
    uploadFileStatus: UploadFileStatus.Done,
    uploadedFileId: response.fileId,
    uploadFileError: null,
  })),
  on(FileProcessingActions.uploadFileFailure, (state, { error }) => ({
    ...state,
    uploadFileStatus: UploadFileStatus.Failed,
    uploadedFileId: null,
    uploadFileError: error,
  })),
  on(FileProcessingActions.cancelUpload, (state) => ({
    ...state,
    uploadFileStatus: null,
    uploadedFileId: null,
    uploadFileError: null,
  })),

  on(FileProcessingActions.loadManufacturersSuccess, (state, { manufacturers }) => ({
    ...state,
    manufacturers,
  })),
  on(FileProcessingActions.loadManufacturersFailure, (state, { error }) => ({
    ...state,
    manufacturers: [],
    error,
  })),

  on(FileProcessingActions.saveFileMetadataSuccess, (state, { response }) => ({
    ...state,
    fileProcessingJobs: (state.fileProcessingJobs ?? []).map((job) =>
      job.fileId === response.fileId ? response : job
    ),
  })),
  on(FileProcessingActions.saveFileMetadataFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(FileProcessingActions.getFilesSuccess, (state, { files }) => ({
    ...state,
    fileProcessingJobs: files,
  })),
  on(FileProcessingActions.getFilesFailure, (state, { error }) => ({
    ...state,
    fileProcessingJobs: [],
    error,
  })),
  on(FileProcessingActions.getFile, (state) => ({
    ...state,
    fileProcessingJob: null,
  })),
  on(FileProcessingActions.getFileSuccess, (state, { file }) => ({
    ...state,
    fileProcessingJob: file,
  })),
  on(FileProcessingActions.getFileFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(FileProcessingActions.getTargetFieldsSuccess, (state, { targetFields }) => ({
    ...state,
    targetFields,
    requiredTargetFields: targetFields.filter((f) => f.required),
  })),
  on(FileProcessingActions.getTargetFieldsFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(FileProcessingActions.getFileMappingSuccess, (state, { fileMapping }) => ({
    ...state,
    fileMapping,
    originalFileMapping: fileMapping,
  })),
  on(FileProcessingActions.getFileMappingFailure, (state, { error }) => ({
    ...state,
    fileMapping: null,
    originalFileMapping: null,
    error,
  })),

  on(FileProcessingActions.saveFileMappingSuccess, (state, { fileMapping }) => ({
    ...state,
    fileMapping,
    originalFileMapping: fileMapping,
  })),
  on(FileProcessingActions.saveFileMappingFailure, (state, { error }) => ({ ...state, error })),

  on(FileProcessingActions.clearFileMapping, (state) => ({
    ...state,
    fileMapping: null,
    originalFileMapping: null,
  })),
  on(FileProcessingActions.updateMappingRow, (state, { index, changes }) => ({
    ...state,
    fileMapping: state.fileMapping
      ? {
          ...state.fileMapping,
          mappings: state.fileMapping.mappings.map((row, i) => (i === index ? { ...row, ...changes } : row)),
        }
      : null,
  })),
  on(FileProcessingActions.getCalculations, (state) => ({
    ...state,
    calculations: null,
    originalCalculations: null,
    addedCalculationRows: [],
    dismissedCalculationFields: [],
    primaryKeyTargetFields: [],
    originalPrimaryKeyTargetFields: [],
  })),
  on(FileProcessingActions.getCalculationsSuccess, (state, { calculations, primaryKeyTargetFields }) => ({
    ...state,
    calculations,
    originalCalculations: calculations,
    addedCalculationRows: [],
    dismissedCalculationFields: [],
    primaryKeyTargetFields,
    originalPrimaryKeyTargetFields: primaryKeyTargetFields,
  })),
  on(FileProcessingActions.togglePrimaryKeyTargetField, (state, { targetField }) => ({
    ...state,
    primaryKeyTargetFields: state.primaryKeyTargetFields.includes(targetField)
      ? state.primaryKeyTargetFields.filter((f) => f !== targetField)
      : [...state.primaryKeyTargetFields, targetField],
  })),
  on(FileProcessingActions.addCalculationRow, (state, { calculation }) => ({
    ...state,
    addedCalculationRows: [...state.addedCalculationRows, calculation],
  })),
  on(FileProcessingActions.removeCalculationRow, (state, { targetField }) => {
    const isAddedRow = state.addedCalculationRows.some((r) => r.targetField === targetField);
    if (isAddedRow) {
      return {
        ...state,
        addedCalculationRows: state.addedCalculationRows.filter((r) => r.targetField !== targetField),
      };
    }
    if (state.dismissedCalculationFields.includes(targetField)) {
      return state;
    }
    return {
      ...state,
      dismissedCalculationFields: [...state.dismissedCalculationFields, targetField],
    };
  }),
  on(FileProcessingActions.updateCalculationFormula, (state, { targetField, formula }) => {
    const isAddedRow = state.addedCalculationRows.some((r) => r.targetField === targetField);
    if (isAddedRow) {
      return {
        ...state,
        addedCalculationRows: state.addedCalculationRows.map((r) =>
          r.targetField === targetField ? { ...r, formula } : r
        ),
      };
    }
    return {
      ...state,
      calculations: state.calculations?.map((c) => (c.targetField === targetField ? { ...c, formula } : c)) ?? null,
    };
  }),
  on(FileProcessingActions.getCalculationsFailure, (state, { error }) => ({
    ...state,
    calculations: null,
    error,
  })),
  on(FileProcessingActions.saveCalculationsSuccess, (state, { calculations }) => ({
    ...state,
    calculations,
    originalCalculations: calculations,
    originalPrimaryKeyTargetFields: state.primaryKeyTargetFields,
    addedCalculationRows: [],
    dismissedCalculationFields: [],
  })),
  on(FileProcessingActions.getFileMappingFailure, (state, { error }) => ({
    ...state,
    originalCalculations: null,
    error,
  })),
  on(FileProcessingActions.getComparisonResultsSuccess, (state, { results }) => ({
    ...state,
    comparisonResults: results,
  })),
  on(FileProcessingActions.getComparisonResultsFailure, (state, { error }) => ({
    ...state,
    comparisonResults: null,
    error,
  })),
  on(FileProcessingActions.confirmTransformation, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.confirmTransformationSuccess, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.confirmTransformationFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(FileProcessingActions.confirmComparison, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.confirmComparisonSuccess, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.confirmComparisonFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(FileProcessingActions.downloadTransformationErrorReport, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.downloadTransformationErrorReportSuccess, (state) => ({
    ...state,
  })),
  on(FileProcessingActions.downloadTransformationErrorReportFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(FileProcessingActions.downloadRawFile, (state) => ({ ...state })),
  on(FileProcessingActions.downloadRawFileSuccess, (state) => ({ ...state })),
  on(FileProcessingActions.downloadRawFileFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(FileProcessingActions.getCalculationChanges, (state) => ({
    ...state,
    calculationChanges: null,
  })),

  on(FileProcessingActions.getCalculationChangesSuccess, (state, { changes }) => ({
    ...state,
    calculationChanges: changes,
  })),
  on(FileProcessingActions.getCalculationChangesFailure, (state, { error }) => ({
    ...state,
    error,
    calculationChanges: null,
  })),

  on(FileProcessingActions.loadUsersSuccess, (state, { users }) => ({
    ...state,
    users,
  })),
  on(FileProcessingActions.loadUsersFailure, (state, { error }) => ({
    ...state,
    users: [],
    error,
  })),

  on(FileProcessingActions.validateFormula, (state) => ({
    ...state,
    formulaValidation: {
      isValidating: true,
      isValid: false,
      errorMessage: null,
    },
  })),
  on(FileProcessingActions.validateFormulaSuccess, (state, { isValid, errorMessage }) => ({
    ...state,
    formulaValidation: {
      isValidating: false,
      isValid,
      errorMessage,
    },
  })),
  on(FileProcessingActions.validateFormulaFailure, (state, { error }) => ({
    ...state,
    formulaValidation: {
      isValidating: false,
      isValid: false,
      errorMessage: error,
    },
  })),
  on(FileProcessingActions.resetFormulaValidation, (state) => ({
    ...state,
    formulaValidation: {
      isValidating: false,
      isValid: false,
      errorMessage: null,
    },
  }))
);

export function fileProcessingReducer(state: FileProcessingState | undefined, action: Action) {
  return reducer(state, action);
}
