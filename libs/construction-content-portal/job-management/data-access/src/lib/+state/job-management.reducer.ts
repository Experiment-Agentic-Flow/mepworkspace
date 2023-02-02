import { createReducer, on, Action } from '@ngrx/store';
import * as JobManagementActions from './job-management.actions';

export const JOB_MANAGEMENT_FEATURE_KEY = 'jobManagement';

export interface JobManagementState {
  selectedId?: string | number; // which JobManagement record has been selected
  loaded: boolean; // has the JobManagement list been loaded
  error?: string | null; // last known error (if any)
  jobImportDialogFlag: boolean;
  adddNewMfrDialogFlag: boolean;
}

export interface JobManagementPartialState {
  readonly [JOB_MANAGEMENT_FEATURE_KEY]: JobManagementState;
}

export const initialJobManagementState: JobManagementState = {
  loaded: false,
  jobImportDialogFlag: false,
  adddNewMfrDialogFlag: false
};

const reducer = createReducer(
  initialJobManagementState,
  on(JobManagementActions.handleJobImportDialog, (state, action) => ({ ...state, jobImportDialogFlag: action.flag })),
  on(JobManagementActions.handleAddNewMfrDialog, (state, action) => ({ ...state, adddNewMfrDialogFlag: action.flag }))
);

export function jobManagementReducer(state: JobManagementState | undefined, action: Action) {
  return reducer(state, action);
}
