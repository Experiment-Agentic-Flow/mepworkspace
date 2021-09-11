import { ProjectModel, ProjectResponse } from '@hcworkspace/hcui/projects/model';
import { createAction, props, union } from '@ngrx/store';

export const loadUserProjects = createAction(
  '[Projects] Load Customer Projects',
  props<{ accountId: string }>()
);

export const loadUserProjectsSuccess = createAction(
  '[Projects] Load Customer Projects Success',
  props<{ projects: any }>()
);

export const loadUserProjectsFailure = createAction(
  '[Projects] Load Customer Projects Failure',
  props<{ errorMessage: any }>()
);

export const setCustomersConnectLicenseId = createAction(
  '[Projects] Set Customers Connect License Id',
  props<{ accountId: string }>()
);

export const setCustomersConnectLicenseIdSuccess = createAction(
  '[Projects] Set Customers Connect License Id Success',
  props<{ licenseId: string }>()
);

export const setCustomersConnectLicenseIdFailure = createAction(
  '[Projects] Set Customers Connect License Id Failure',
  props<{ errorMessage: any }>()
);

export const createProject = createAction (
  '[Projects] Create Project',
  (payload: ProjectModel) => ({payload})
);

export const createProjectSuccess = createAction (
  '[Projects] Create Project Success',
  (payload: ProjectResponse) => ({payload})
);

export const createProjectError = createAction (
  '[Projects] Create Project Error'
);

export const editProject = createAction (
  '[Projects] Edit Project',
  (payload: ProjectModel) => ({payload})
);

export const editProjectSuccess = createAction (
  '[Projects] Edit Project Success',
  (payload: ProjectResponse) => ({payload})
);

export const editProjectError = createAction (
  '[Projects] Edit Project Error'
);

export const deleteProject = createAction (
  '[Projects] Delete Project',
  (payload: string) => ({payload})
);

export const deleteProjectSuccess = createAction (
  '[Projects] Delete Project Success',
  (payload: string) => ({payload})
);

export const deleteProjectError = createAction (
  '[Projects] Delete Project Error'
);

export const selectProject = createAction (
  '[Projects] Select Project',
  (projectId: string) => ({projectId})
);


const projectsActions = union({
  loadUserProjects,
  loadUserProjectsSuccess,
  loadUserProjectsFailure,
  createProject,
  editProject,
  setCustomersConnectLicenseId,
  setCustomersConnectLicenseIdSuccess,
  setCustomersConnectLicenseIdFailure
});

export type ProjectsActionsUnion = typeof projectsActions;
