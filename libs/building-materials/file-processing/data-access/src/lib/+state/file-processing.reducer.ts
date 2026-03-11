import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { createReducer, on, Action } from '@ngrx/store';

import * as FileProcessingActions from './file-processing.actions';
import {
  Country,
  Currency,
  FileProcessingEntity,
  FileProcessingJob,
  FileProcessingJobStatus,
  FileProcessingJobStepName,
  FileProcessingJobStepStatus,
  JobPriority,
  Manufacturer,
  UploadFileStatus,
} from '@hcworkspace/building-materials/file-processing/model';

export const FILE_PROCESSING_FEATURE_KEY = 'fileProcessing';

export interface FileProcessingState extends EntityState<FileProcessingEntity> {
  selectedId?: string | number;
  loaded: boolean;
  error?: string | null;
  uploadFileStatus: UploadFileStatus | null;
  manufacturers: Manufacturer[];
  fileProcessingJobs: FileProcessingJob[] | null;
}

export interface FileProcessingPartialState {
  readonly [FILE_PROCESSING_FEATURE_KEY]: FileProcessingState;
}

export const fileProcessingAdapter: EntityAdapter<FileProcessingEntity> = createEntityAdapter<FileProcessingEntity>();

export const initialFileProcessingState: FileProcessingState = fileProcessingAdapter.getInitialState({
  loaded: false,
  uploadFileStatus: null,
  manufacturers: [],
  fileProcessingJobs: null,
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
  })),
  on(FileProcessingActions.uploadFileSuccess, (state) => ({
    ...state,
    uploadFileStatus: UploadFileStatus.Done,
  })),
  on(FileProcessingActions.uploadFileFailure, (state) => ({
    ...state,
    uploadFileStatus: UploadFileStatus.Failed,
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

  on(FileProcessingActions.saveFileMetadataSuccess, (state, { response, metadata }) => {
    // --- Mocked fileProcessingJob creation, will be removed after BE integration.
    const manufacturerName =
      state.manufacturers.find((m) => m.id === metadata.manufacturer)?.name ?? metadata.manufacturer;
    const now = new Date().toISOString();
    const newJob: FileProcessingJob = {
      id: response.id,
      fileNo: (state.fileProcessingJobs?.length ?? 0) + 1,
      fileName: metadata.fileName,
      manufacturerName,
      status: FileProcessingJobStatus.InProgress,
      activeStep: FileProcessingJobStepName.Ingestion,
      steps: [
        { name: FileProcessingJobStepName.Ingestion, status: FileProcessingJobStepStatus.InProgress },
        { name: FileProcessingJobStepName.Mapping, status: FileProcessingJobStepStatus.NotStarted },
        { name: FileProcessingJobStepName.BusinessRulesConfiguration, status: FileProcessingJobStepStatus.NotStarted },
        { name: FileProcessingJobStepName.RawDataTransformation, status: FileProcessingJobStepStatus.NotStarted },
        { name: FileProcessingJobStepName.MatchingAndComparison, status: FileProcessingJobStepStatus.NotStarted },
      ],
      priority: JobPriority.Medium,
      priceEffectiveAt: metadata.effectiveDate,
      updatedAt: now,
      uploadedBy: 'Current User',
      countries: metadata.countries as Country[],
      currency: metadata.currency as Currency,
      ucc: '2342',
      assignedTo: 'Current User',
      uploadedAt: now,
    };
    // ---
    return {
      ...state,
      uploadFileStatus: null,
      fileProcessingJobs: [...(state.fileProcessingJobs ?? []), newJob],
    };
  }),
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
  }))
);

export function fileProcessingReducer(state: FileProcessingState | undefined, action: Action) {
  return reducer(state, action);
}
