import {
  AddressRequest,
  AddressResponse,
  ProjectResponse,
  SaveProjectConfig,
  UserDetailsResponse,
} from '@hcworkspace/shared/platform/projects/model';
import { createAction, props, union } from '@ngrx/store';
import { FSObject } from 'trimble-connect-sdk';

export const projectsEffectsInit = createAction('[Projects] Init');

export const loadProjects = createAction('[Projects] Load Customer Projects');

export const loadProjectsSuccess = createAction(
  '[Projects] Load Customer Projects Success',
  props<{ projects: any }>()
);

export const loadProjectsFailure = createAction(
  '[Projects] Load Customer Projects Failure',
  props<{ errorMessage: any }>()
);

export const setCustomersConnectLicenseId = createAction(
  '[Projects] Set Customers Connect License Id',
  props<{ accountId: string; productSku: string }>()
);

export const setCustomersConnectLicenseIdSuccess = createAction(
  '[Projects] Set Customers Connect License Id Success',
  props<{ licenseId: string }>()
);

export const setCustomersConnectLicenseIdFailure = createAction(
  '[Projects] Set Customers Connect License Id Failure',
  props<{ errorMessage: any }>()
);

export const createProject = createAction('[Projects] Create Project', (payload: SaveProjectConfig) => ({ payload }));

export const createProjectSuccess = createAction('[Projects] Create Project Success', (payload: ProjectResponse) => ({
  payload,
}));

export const createProjectError = createAction('[Projects] Create Project Error');

export const editProject = createAction('[Projects] Edit Project', (payload: SaveProjectConfig) => ({ payload }));

export const editProjectSuccess = createAction('[Projects] Edit Project Success', (payload: ProjectResponse) => ({
  payload,
}));

export const editProjectSuccessWithReset = createAction('[Projects] Edit Success And Reset Project', (payload: ProjectResponse) => ({
  payload,
}));

export const editProjectError = createAction('[Projects] Edit Project Error');

export const deleteProject = createAction('[Projects] Delete Project', (payload: string) => ({ payload }));

export const deleteProjectSuccess = createAction('[Projects] Delete Project Success', (payload: string) => ({
  payload,
}));

export const deleteProjectFinished = createAction('[Projects] Delete Project Finished');

export const deleteProjectError = createAction('[Projects] Delete Project Error');

export const selectProject = createAction('[Projects] Select Project', (projectId: string) => ({ projectId }));

export const resetSelectedProject = createAction('[Projects] Reset Selected Project');

export const selectProjectOnDuplicate = createAction(
  '[Projects] Select Project On Duplicate',
  (project: { id: string; name: string; }) => ({ project })
);

export const getFilesAndFolders = createAction('[Files And Folders] Get Files And Folders');

export const getFilesAndFoldersSuccess = createAction(
  '[Files And Folders] Get Files And Folders Success',
  props<{ filesAndFolders: FSObject[] }>()
);

export const getFilesAndFoldersFailure = createAction(
  '[Files And Folders] Get Files And Folders Failure',
  props<{ error: any }>()
);

export const loadUsersForProject = createAction('[Projects] Load Users For Project', props<{ projectId: string }>());

export const loadUsersForProjectSuccess = createAction(
  '[Projects] Load Users For Project Success',
  props<{ users: UserDetailsResponse[] }>()
);

export const loadUsersForProjectFailure = createAction(
  '[Projects] Load Users For Project Failure',
  props<{ errorMessage: any }>()
);

export const clearSelectedProjectUsers = createAction('[Projects] Clear Selected Project Users');

export const getProject = createAction('[Projects] Get Project', (projectId: string) => ({ projectId }));

export const getProjectSuccess = createAction('[Projects] Get Project Success', props<{ project: ProjectResponse }>());

export const getProjectFailure = createAction('[Projects] Get Project Failure', props<{ errorMessage: any }>());

export const requestAccess = createAction('[Projects] Request Access', (projectId: string) => ({ projectId }));

export const requestAccessSuccess = createAction('[Projects] Request Access Success');

export const requestAccessFailure = createAction('[Projects] Request Access Failure', props<{ errorMessage: any }>());

export const createAddress = createAction(
  '[Projects] Create Address',
  props<{ createAddressRequest: AddressRequest }>()
);

export const createAddressSuccess = createAction('[Projects] Create Address Success', props<{ uuid: string }>());

export const createAddressFailure = createAction('[Projects] Create Address Failure', props<{ errorMessage: any }>());

export const loadAddress = createAction('[Projects] Load Address', props<{ uuid: string }>());

export const loadAddressSuccess = createAction(
  '[Projects] Load Address Success',
  props<{ addressResponse: AddressResponse }>()
);

export const loadAddressFailure = createAction('[Projects] Load Address Failure', props<{ errorMessage: any }>());

export const updateAddress = createAction(
  '[Projects] Update Address',
  props<{ uuid: string; updateAddressRequest: AddressRequest }>()
);

export const updateAddressSuccess = createAction('[Projects] Update Address Success', props<{ uuid: string }>());

export const updateAddressFailure = createAction('[Projects] Update Address Failure', props<{ errorMessage: any }>());

export const deleteAddress = createAction('[Projects] Delete Address', props<{ uuid: string }>());

export const deleteAddressSuccess = createAction('[Projects] Delete Address Success', props<{ uuid: string }>());

export const deleteAddressFailure = createAction('[Projects] Delete Address Failure', props<{ errorMessage: any }>());

const projectsActions = union({
  projectsEffectsInit,
  loadProjects,
  loadProjectsSuccess,
  loadProjectsFailure,
  createProject,
  editProject,
  setCustomersConnectLicenseId,
  setCustomersConnectLicenseIdSuccess,
  setCustomersConnectLicenseIdFailure,
  loadUsersForProject,
  loadUsersForProjectSuccess,
  loadUsersForProjectFailure,
  clearSelectedProjectUsers,
  getProject,
  getProjectSuccess,
  getProjectFailure,
  requestAccess,
  requestAccessSuccess,
  requestAccessFailure,
  createAddress,
  createAddressSuccess,
  createAddressFailure,
  loadAddress,
  loadAddressSuccess,
  loadAddressFailure,
  updateAddress,
  updateAddressSuccess,
  updateAddressFailure,
  deleteAddress,
  deleteAddressSuccess,
  deleteAddressFailure,
});

export type ProjectsActionsUnion = typeof projectsActions;
