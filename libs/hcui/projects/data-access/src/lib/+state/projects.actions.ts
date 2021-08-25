import { createAction, props, union } from '@ngrx/store';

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

const projectsActions = union({
  loadUserProjects,
  loadUserProjectsSuccess,
  loadUserProjectsFailure
});

export type ProjectsActionsUnion = typeof projectsActions;
