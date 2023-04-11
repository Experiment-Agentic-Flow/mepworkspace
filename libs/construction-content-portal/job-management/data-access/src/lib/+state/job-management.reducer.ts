import {
  NewPropertyDialog,
  NewPropertyValueDialog,
  AddNewHeaderDialog
} from '@hcworkspace/construction-content-portal/job-management/model';
import { createReducer, on, Action } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';

export const JOB_MANAGEMENT_FEATURE_KEY = 'jobManagement';

export interface JobManagementState {
  selectedId?: string | number; // which JobManagement record has been selected
  loaded: boolean; // has the JobManagement list been loaded
  error?: string | null; // last known error (if any)
  jobImportDialogFlag: boolean;
  addNewMfrDialogFlag: boolean;
  addNewHeaderDialog: AddNewHeaderDialog;
  addNewPropertyDialog: NewPropertyDialog;
  addNewPropertyValueDialog: NewPropertyValueDialog;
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
    jobConfigData: [],
  },
  addNewPropertyDialog: {
    flag: false,
    jobConfigData: jobConfigurationData,
  },
  addNewPropertyValueDialog: {
    flag: false,
    propertyValueData:{
      id: null,
      providedName: null,
      mappedTo: null,
      mapStatus: null
    }
  }
};

const reducer = createReducer(
  initialJobManagementState,
  on(JobManagementActions.handleJobImportDialog, (state, action) => ({ ...state, jobImportDialogFlag: action.flag })),
  on(JobManagementActions.handleAddNewMfrDialog, (state, action) => ({ ...state, addNewMfrDialogFlag: action.flag })),
  on(JobManagementActions.handleAddNewHeaderDialog, (state, action) => ({
    ...state,
    addNewHeaderDialog: action.AddNewHeaderDialog,
  })),
  on(JobManagementActions.handleAddNewPropertyDialog, (state, action) => ({
    ...state,
    addNewPropertyDialog: action.NewPropertyDialog,
  })),
  on(JobManagementActions.handleAddNewPropertyValueDialog, (state, action) => ({
    ...state,
    addNewPropertyValueDialog: action.NewPropertyValueDialog,
  })),
);

export function jobManagementReducer(state: JobManagementState | undefined, action: Action) {
  return reducer(state, action);
}
