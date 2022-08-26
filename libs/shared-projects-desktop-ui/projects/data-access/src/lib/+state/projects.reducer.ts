import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SharedProjectsDesktopUiProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SharedProjectsDesktopUiProjectsState;
}

export const initialState: SharedProjectsDesktopUiProjectsState = {
  ...sharedProjectsInitialState,
  myDistributors: [],
};

const projectsReducer = createReducer(
  initialState,
  on(ProjectsActionTypes.loadProjectDistributors, (state, action) => ({
    ...state,
    myDistributors: action.distributors,
  })),

  on(ProjectsActionTypes.deleteProjectDistributor, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  })),
);

export const reducer = (state: SharedProjectsDesktopUiProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const SharedProjectsDesktopUiProjectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
  };
  return projectsReducer(SharedProjectsDesktopUiProjectState, action);
}
