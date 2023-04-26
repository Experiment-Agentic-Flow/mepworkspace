import { BomModel, CreateBomRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer,
} from '@hcworkspace/shared/platform/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as SxuiProjectsActions from './projects.actions';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxuiProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
  boms: BomModel[];
  bom: BomModel;
  bomRequest: CreateBomRequest;
  selectedBom: BomModel;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxuiProjectsState;
}

export const initialState: SxuiProjectsState = {
  ...sharedProjectsInitialState,
  myDistributors: [],
  boms: [],
  bom: undefined,
  bomRequest: undefined,
  selectedBom: undefined,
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

  on(SxuiProjectsActions.loadBomSuccess, (state, action) => ({
    ...state,
    bom: action.bom,
  })),

  on(SxuiProjectsActions.loadBomsSuccess, (state, action) => ({
    ...state,
    boms: action.boms,
  })),

  on(SxuiProjectsActions.bomSelected, (state, action) => ({
    ...state,
    selectedBom: action.bom,
  })),

  on(SxuiProjectsActions.bomUnloaded, (state, action) => ({
    ...state,
    selectedBom: null,
  })),
  on(SxuiProjectsActions.loadErpRegistrationsSuccess, (state) => ({
    ...state
  }))
);

export const reducer = (state: SxuiProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const sxuiProjectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
    boms: state.boms,
    bom: state.bom,
    bomRequest: state.bomRequest,
    selectedBom: state.selectedBom,
  };
  return projectsReducer(sxuiProjectState, action);
};
