import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface CxuiProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: CxuiProjectsState;
}

export const CxuiInitialState: CxuiProjectsState = {
  ...initialState,
  myDistributors: [],
};

const projectsReducer = createReducer(
  CxuiInitialState,
  on(ProjectsActionTypes.loadProjectDistributors, (state, action) => ({
    ...state,
    myDistributors: action.distributors,
  })),
  on(ProjectsActionTypes.projectDistributorDeleted, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  }))
);

export function reducer(state: CxuiProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const hcuiPprojectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
  };
  return projectsReducer(hcuiPprojectState, action);
}
