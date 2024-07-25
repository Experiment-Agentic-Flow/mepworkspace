import { Action, createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as ProjectAction from './project.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxmobileProjectsState {
  projectBreadcrumbs: Breadcrumb[];
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxmobileProjectsState;
}

export const initialState: SxmobileProjectsState = {
  projectBreadcrumbs: [],
};

const projectsReducer = createReducer(
  initialState,
  on(ProjectAction.setProjectsBreadcrumbs, (state, { projectBreadcrumbs }) => ({
    ...state,
    projectBreadcrumbs,
  })),
  on(ProjectAction.addNewBreadcrumb, (state, { projectBreadcrumb }) => {
    const isAlreadyLast = state.projectBreadcrumbs[state.projectBreadcrumbs.length - 1]?.id === projectBreadcrumb.id;
    return {
      ...state,
      projectBreadcrumbs: isAlreadyLast ? state.projectBreadcrumbs : [...state.projectBreadcrumbs, projectBreadcrumb],
    };
  }),
  on(ProjectAction.projectsBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    projectBreadcrumbs: state.projectBreadcrumbs.slice(0, index + 1),
  }))
);

export const reducer = (state: SxmobileProjectsState | undefined, action: Action) => {
  const sxmobileProjectsState = { projectBreadcrumbs: state.projectBreadcrumbs };
  return projectsReducer(sxmobileProjectsState, action);
};
