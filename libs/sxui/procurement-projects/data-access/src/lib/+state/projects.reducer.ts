import { cloneDeep } from 'lodash/cloneDeep';
import { BatchResponse, BomLineResponse, BomModel, ErpProjectResponse, Paginated } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import {
  initialState as sharedProjectsInitialState,
  ProjectsState,
  reducer as sharedProjectsReducer
} from '@hcworkspace/shared/platform/projects/data-access';
import { Action, createReducer, on } from '@ngrx/store';
import * as SxuiProjectsActions from './projects.actions';
import * as ProjectsActionTypes from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'projects';

export interface SxuiProjectsState extends ProjectsState {
  myDistributors: MyDistributor[];
  boms: Paginated<BomModel>;
  bom: BomModel;
  bomLines: Paginated<BomLineResponse>;
  selectedBom: BomModel;
  erpProjects: Paginated<ErpProjectResponse>;
  searchOpenedFromBomPage: boolean;
  selectedBomLines: string[];
  bomImportStarted: boolean;
}

export interface ProjectsPartialState {
  readonly [PROJECTS_FEATURE_KEY]: SxuiProjectsState;
}

export const initialState: SxuiProjectsState = {
  ...sharedProjectsInitialState,
  myDistributors: [],
  boms: undefined,
  bomLines: undefined,
  bom: undefined,
  selectedBom: undefined,
  erpProjects: undefined,
  searchOpenedFromBomPage: false,
  selectedBomLines: [],
  bomImportStarted: false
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

  on(SxuiProjectsActions.refreshBoms, (state) => ({
    ...state,
    boms: undefined
  })),

  on(SxuiProjectsActions.loadBomsSuccess, (state, action) => ({
    ...state,
    boms: {
      ...action.boms,
      items: [
        ...(state.boms?.items.map((bom) => ({
          ...bom,
          projectName: state.projects.find(project => project.id === bom.projectId)?.name })) || []),

        ...(action.boms?.items.map((bom) => ({
          ...bom,
          projectName: state.projects.find(project => project.id === bom.projectId)?.name })) || [])
      ]
    },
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
    ...state,
  })),
  on(SxuiProjectsActions.loadErpProjects, (state) => ({ ...state, erpProjects: undefined })),
  on(SxuiProjectsActions.loadErpProjectsSuccess, (state, action) => ({
    ...state,
    erpProjects: action.erpProjects,
  })),
  on(SxuiProjectsActions.loadBomLines, (state) => ({ ...state, bomLines: undefined })),
  on(SxuiProjectsActions.loadBomLinesSuccess, (state, action) => ({
    ...state,
    bomLines: action.bomLines,
  })),
  on(SxuiProjectsActions.loadBomLinesBatchSuccess, (state, action) => {
    const updatedBomLines = action.batchResponse?.items;
    const bomLines = state.bomLines?.items.map(existingBomLine =>
      updatedBomLines?.find(line => line.identifier === existingBomLine.id)?.item || existingBomLine
    );

    return {
      ...state,
      bomLines: { ...state.bomLines, items: bomLines } as Paginated<BomLineResponse>
    }
  }),
  on(SxuiProjectsActions.searchOpenedFromBomPage, (state, action) => ({
    ...state,
    searchOpenedFromBomPage: action.searchOpenedFromBomPage,
  })),
  on(SxuiProjectsActions.selectedBomLines, (state, action) => ({
    ...state,
    selectedBomLines: action.selectedBomLines
  })),
  on(SxuiProjectsActions.deleteBomLinesSuccess, (state, action) => ({
    ...state,
    bomLines: {
      ...state.bomLines,
      itemCount: state.bomLines.itemCount - action.bomLineIds.length,
      totalItems: state.bomLines.totalItems - action.bomLineIds.length,
      items: state.bomLines.items.filter((bomLine) => !action.bomLineIds.includes(bomLine.id))
    } as Paginated<BomLineResponse>
  })),
  on(SxuiProjectsActions.deleteBomSuccess, (state, action) => ({
    ...state,
    boms: {...state.boms, items: state.boms.items.filter((bom) => bom.id !== action.bomId)}
  })),
  on(SxuiProjectsActions.bomImportStarted, (state, action) => ({
    ...state,
    bomImportStarted: action.bomImportStarted,
  }))
);

export const reducer = (state: SxuiProjectsState | undefined, action: Action) => {
  const baseProjectsState = sharedProjectsReducer(state, action);
  const sxuiProjectState = {
    ...baseProjectsState,
    myDistributors: state.myDistributors,
    boms: state.boms,
    bom: state.bom,
    bomLines: state.bomLines,
    selectedBom: state.selectedBom,
    erpProjects: state.erpProjects,
    searchOpenedFromBomPage: state.searchOpenedFromBomPage,
    selectedBomLines: state.selectedBomLines,
    bomImportStarted: state.bomImportStarted
  };
  return projectsReducer(sxuiProjectState, action);
};
