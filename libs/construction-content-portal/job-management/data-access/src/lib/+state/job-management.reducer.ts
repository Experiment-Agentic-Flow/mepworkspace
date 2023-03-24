import {
  JobConfigDialog,
  JobTransformDialog,
  NewPropertyDialog,
  AddNewHeaderDialog,
  ConfirmationDialog,
  JobConfigReviewDialog,
  JobConfigReworkDialog,
  AttributeValueMappingDialog,
} from '@hcworkspace/construction-content-portal/job-management/model';
import { createReducer, on, Action } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';

export const JOB_MANAGEMENT_FEATURE_KEY = 'jobManagement';

export interface JobManagementState {
  selectedId?: string | number; // which JobManagement record has been selected
  loaded: boolean; // has the JobManagement list been loaded
  error?: string | null; // last known error (if any)
  jobImportDialogFlag: boolean;
  jobConfigDialog: JobConfigDialog;
  jobConfigReviewDialog: JobConfigReviewDialog;
  jobTransformDialog: JobTransformDialog;
  addNewMfrDialogFlag: boolean;
  addNewHeaderDialog: AddNewHeaderDialog;
  addNewPropertyDialog: NewPropertyDialog;
  confirmationDialog: ConfirmationDialog;
  jobConfigReworkDialog: JobConfigReworkDialog;
  attributeValueMapping: AttributeValueMappingDialog;
}
export interface JobManagementPartialState {
  readonly [JOB_MANAGEMENT_FEATURE_KEY]: JobManagementState;
}

const jobConfigurationData = {
  id: null,
  importedFileHeader: null,
  sampleValue: null,
  mappedTo: null,
  businessRule: null,
  notes: null,
  mapStatus: null,
  approvalStatus: null,
};

export const initialJobManagementState: JobManagementState = {
  loaded: false,
  jobImportDialogFlag: false,
  addNewMfrDialogFlag: false,
  addNewHeaderDialog: {
    flag: false,
    newHeaderData: jobConfigurationData,
    jobConfigData: [jobConfigurationData],
  },
  addNewPropertyDialog: {
    flag: false,
    jobConfigData: jobConfigurationData,
  },
  jobConfigDialog: {
    name: null,
    flag: false,
    jobConfigData: [jobConfigurationData],
  },
  jobTransformDialog: {
    name: null,
    flag: false,
    jobTransformData: [
      {
        id: null,
        derivedHeaderName: null,
        derivedHeaderValue: null,
        derivedValueName: null,
        derivedSampleValue: null,
        derivedUomName: null,
        derivedUomValue: null,
      },
    ],
  },
  confirmationDialog: {
    flag: false,
    parentName: null,
  },
  jobConfigReviewDialog: {
    name: null,
    flag: false,
    jobConfigReviewData: [
      {
        id: null,
        propertyGroup: null,
        importedFileHeader: null,
        sampleValue: null,
        mappedTo: null,
        businessRule: null,
        notes: null,
        mapStatus: null,
        approvalStatus: null,
      },
    ],
  },
  jobConfigReworkDialog: {
    name: null,
    flag: false,
    jobConfigData: [jobConfigurationData],
  },
  attributeValueMapping: {
    flag: false,
    name: null,
    attributeValueData: [
      {
        id: null,
        name: null,
        providedValue: null,
        mappedTo: null,
        mappingStatus: null,
      },
    ],
  },
};

const reducer = createReducer(
  initialJobManagementState,
  on(JobManagementActions.handleJobImportDialog, (state, action) => ({ ...state, jobImportDialogFlag: action.flag })),
  on(JobManagementActions.handleAddNewMfrDialog, (state, action) => ({ ...state, addNewMfrDialogFlag: action.flag })),
  on(JobManagementActions.handleJobConfigDialog, (state, action) => ({
    ...state,
    jobConfigDialog: action.JobConfigDialog,
  })),
  on(JobManagementActions.handleJobTransformDialog, (state, action) => ({
    ...state,
    jobTransformDialog: action.JobTransformDialog,
  })),
  on(JobManagementActions.handleAddNewHeaderDialog, (state, action) => ({
    ...state,
    addNewHeaderDialog: action.AddNewHeaderDialog,
  })),
  on(JobManagementActions.handleAddNewPropertyDialog, (state, action) => ({
    ...state,
    addNewPropertyDialog: action.NewPropertyDialog,
  })),
  on(JobManagementActions.handleConfirmationDialog, (state, action) => ({
    ...state,
    confirmationDialog: action.ConfirmationDialog,
  })),
  on(JobManagementActions.handleJobConfigReviewDialog, (state, action) => ({
    ...state,
    jobConfigReviewDialog: action.JobConfigReviewDialog,
  })),
  on(JobManagementActions.handleJobConfigReworkDialog, (state, action) => ({
    ...state,
    jobConfigReworkDialog: action.JobConfigReworkDialog,
  })),
  on(JobManagementActions.handleAttributeValueMappingDialog, (state, action) => ({
    ...state,
    attributeValueMapping: action.AttributeValueMappingDialog,
  }))
);

export function jobManagementReducer(state: JobManagementState | undefined, action: Action) {
  return reducer(state, action);
}
