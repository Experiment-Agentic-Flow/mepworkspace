import { JobConfigDialog, JobConfigurationModel, JobTransformDialog, NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { createReducer, on, Action } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';

export const JOB_MANAGEMENT_FEATURE_KEY = 'jobManagement';

export interface JobManagementState {
  selectedId?: string | number; // which JobManagement record has been selected
  loaded: boolean; // has the JobManagement list been loaded
  error?: string | null; // last known error (if any)
  jobImportDialogFlag: boolean;
  jobConfigDialog: JobConfigDialog;
  jobTransformDialog: JobTransformDialog;
  addNewMfrDialogFlag: boolean;
  addNewHeaderDialogFlag: boolean;
  addNewPropertyDialog: NewPropertyDialog;
  addNewHeader: JobConfigurationModel;
}
export interface JobManagementPartialState {
  readonly [JOB_MANAGEMENT_FEATURE_KEY]: JobManagementState;
}

export const initialJobManagementState: JobManagementState = {
  loaded: false,
  jobImportDialogFlag: false,
  addNewMfrDialogFlag: false,
  addNewHeaderDialogFlag: false,
  addNewPropertyDialog: {
    selectedIndex: null,
    flag: false
  },
  jobConfigDialog: {
    name: null,
    flag: false,
    jobConfigData: [{
      id: null,
      importedFileHeader: null,
      sampleValue: null,
      mappedTo: null,
      businessRule: null,
      notes: null,
      mapStatus: null,
      approvalStatus: false
    }]
  },
  jobTransformDialog: {
    name: null,
    flag: false,
    jobTransformData:[{
      id: null,
      derivedHeader: null,
      derivedValue: null,
      derivedUOM: null
    }]
  },
  addNewHeader: {
    id: null,
    importedFileHeader: null,
    sampleValue: null,
    mappedTo: null,
    businessRule: null,
    notes: null,
    mapStatus: null,
    approvalStatus: false
  }
};

const reducer = createReducer(
  initialJobManagementState,
  on(JobManagementActions.handleJobImportDialog, (state, action) => ({ ...state, jobImportDialogFlag: action.flag })),
  on(JobManagementActions.handleAddNewMfrDialog, (state, action) => ({ ...state, addNewMfrDialogFlag: action.flag })),
  on(JobManagementActions.handleJobConfigDialog, (state, action) => ({ ...state, jobConfigDialog: action.JobConfigDialog })),
  on(JobManagementActions.handleJobTransformDialog, (state, action) => ({ ...state, jobTransformDialog: action.JobTransformDialog })),
  on(JobManagementActions.handleAddNewHeaderDialog, (state, action) => ({...state, addNewHeaderDialogFlag: action.flag})),
  on(JobManagementActions.addNewHeader, (state, action) => ({...state, addNewHeader: action.AddNewHeader})),
  on(JobManagementActions.handleAddNewPropertyDialog, (state, action) => ({ ...state, addNewPropertyDialog: action.NewPropertyDialog })),
);

export function jobManagementReducer(state: JobManagementState | undefined, action: Action) {
  return reducer(state, action);
}
