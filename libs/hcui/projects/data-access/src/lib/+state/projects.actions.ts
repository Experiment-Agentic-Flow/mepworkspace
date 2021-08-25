import { createAction, props, union } from '@ngrx/store';
import { Project } from 'trimble-connect-sdk';

export const loadUserProjects = createAction(
  '[Projects] Load Customer Projects'
);

export const loadUserProjectsSuccess = createAction(
  '[Projects] Load Customer Projects Success',
  props<{ projects: any }>()
);

export const loadUserProjectsFailure = createAction(
  '[Projects] Load Customer Projects Failure',
  props<{ errorMessage: any }>()
);

export const createProject = createAction (
  '[Projects] Create Project',
  (payload: Project) => ({payload})
);

export const createProjectSuccess = createAction (
  '[Projects] Create Project Success',
  (payload: Project) => ({payload})
);

export const createProjectError = createAction (
  '[Projects] Create Project Error'
);

const projectsActions = union({
  loadUserProjects,
  loadUserProjectsSuccess,
  loadUserProjectsFailure,
  createProject
});

export type ProjectsActionsUnion = typeof projectsActions;
