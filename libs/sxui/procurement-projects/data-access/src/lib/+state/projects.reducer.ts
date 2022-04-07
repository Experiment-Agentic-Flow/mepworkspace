import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as SxuiProjectsActions from './projects.actions';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxuiProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
  boms: BomModel[],
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxuiProjectsState;
}

export const SxuiInitialState: SxuiProjectsState = {
  ...initialState,
  myDistributors: [],
  boms: [],
};

const projectsReducer = createReducer(
  SxuiInitialState,
  on(ProjectsActionTypes.loadProjectDistributors, (state, action) => ({
    ...state,
    myDistributors: action.distributors,
  })),

  on(ProjectsActionTypes.deleteProjectDistributor, (state, action) => ({
    ...state,
    myDistributors: state.myDistributors.filter((distributor) => distributor.relationshipId !== action.relationshipId),
  })),

  on(SxuiProjectsActions.loadBomsSuccess, (state, action) => ({
    ...state,
    boms: action.boms
  })),
);

export function reducer(state: SxuiProjectsState | undefined, action: Action) {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const sxuiProjectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
    boms: state.boms,
  };
  return projectsReducer(sxuiProjectState, action);
}
