import { createReducer, on, Action } from '@ngrx/store';

import * as ProjectActions from './project.actions';
import {
  Project,
  IViewComponentDictionary,
  ViewComponent,
  Connection,
  ProjectCalculation,
} from '../models/project.models';

export const PROJECT_FEATURE_KEY = 'project';

export interface ProjectState {
  projectId?: string | undefined; //ProjectId
  loaded: boolean; // has the Supply list been loaded
  calcsLoaded: boolean; // has the Supply list been loaded
  refreshed: boolean; // has the Supply list been refreshed
  error?: string | null; // last known error (if any)
  project?: Project;
  projectCalculation?: ProjectCalculation;
  createdProjectId?: string | undefined;
  myProjectIds?: string[] | null;
  myProjectsLoaded: boolean;
}

export interface ProjectPartialState {
  readonly [PROJECT_FEATURE_KEY]: ProjectState;
}

export const initialProjectState: ProjectState = {
  // set initial required properties
  loaded: false,
  calcsLoaded: false,
  refreshed: false,
  myProjectsLoaded: false,
};

const reducer = createReducer(
  initialProjectState,
  on(ProjectActions.initPage, (state) => ({ ...state, loaded: false, error: null })),
  on(ProjectActions.initializeProject, (state) => ({
    ...state,
    loaded: false,
    error: null,
    projectId: undefined,
    project: undefined,
  })),
  on(ProjectActions.initializeProjectSuccess, (state, { projectId, project }) => ({
    ...state,
    loaded: true,
    error: null,
    projectId: projectId,
    project: project,
  })),
  on(ProjectActions.initializeProjectFailure, (state, { error }) => ({
    ...state,
    loaded: true,
    error: error,
    projectId: undefined,
    project: undefined,
  })),
  on(ProjectActions.initializeMyProjects, (state) => ({ ...state, myProjectsLoaded: false, error: null })),
  on(ProjectActions.initializeMyProjectsSuccess, (state, { projectIds }) => ({
    ...state,
    myProjectsLoaded: true,
    myProjectIds: projectIds,
  })),
  on(ProjectActions.initializeMyProjectsFailure, (state, { error }) => ({
    ...state,
    error: error,
    myProjectsLoaded: true,
  })),

  on(ProjectActions.initializeProjectCalculation, (state) => ({ ...state, calcsLoaded: false, error: null })),

  on(ProjectActions.requestCalculate, (state) => ({
    ...state,
    calcsLoaded: false,
    error: null,
    projectCalculation: undefined,
  })),

  on(ProjectActions.initializeProjectCalculationSuccess, (state, { projectCalculation }) => ({
    ...state,
    calcsLoaded: true,
    error: null,
    projectCalculation: projectCalculation,
  })),

  on(ProjectActions.initializeProjectCalculationFailure, (state, { error }) => ({
    ...state,
    calcsLoaded: false,
    error: `Get Calculations Failure: ${error}`,
    projectCalculation: undefined,
  })),

  on(ProjectActions.deleteProjectSuccess, (state, { projectId }) => {
    if (state.myProjectIds != null && state.myProjectIds.includes(projectId)) {
      var projIds = state.myProjectIds.filter((p) => p !== projectId);

      return { ...state, myProjectIds: projIds };
    }

    return { ...state };
  }),

  on(ProjectActions.deleteComponentSuccess, (state, { projectId, componentId }) => {
    let components: IViewComponentDictionary = {};
    if (state.project != null) {
      Object.entries(state.project.components).forEach(([key, value]) => {
        if (key != componentId) {
          components[key] = value as ViewComponent;
        }
      });
    }
    return {
      ...state,
      project: {
        ...state.project,
        components: components,
      },
    };
  }),
  on(ProjectActions.createProjectSuccess, (state, { projectId }) => ({
    ...state,
    createdProjectId: projectId,
  }))
);

export function projectReducer(state: ProjectState | undefined, action: Action) {
  return reducer(state, action);
}
