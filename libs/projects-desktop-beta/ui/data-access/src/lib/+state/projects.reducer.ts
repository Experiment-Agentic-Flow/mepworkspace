import { BomModel } from '@hcworkspace/projects-desktop-beta/ui/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as projects-desktop-betaProjectsActions from './projects.actions';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface projects-desktop-betaProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
  boms: BomModel[],
  selectedBom: BomModel
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: projects-desktop-betaProjectsState;
}

export const initialState: projects-desktop-betaProjectsState = {
  ...sharedProjectsInitialState,
  myDistributors: [],
  boms: [],
  selectedBom: undefined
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

  on(projects-desktop-betaProjectsActions.loadBomsSuccess, (state, action) => ({
    ...state,
    boms: action.boms
  })),
  on(projects-desktop-betaProjectsActions.bomSelected, (state, action) => ({
    ...state,
    selectedBom: action.bom
  })),
  on(projects-desktop-betaProjectsActions.bomUnloaded, (state, action) => ({
    ...state,
    selectedBom: null
  })),
);

export const reducer = (state: projects-desktop-betaProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const projects-desktop-betaProjectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
    boms: state.boms,
    selectedBom: state.selectedBom
  };
  return projectsReducer(projects-desktop-betaProjectState, action);
}
