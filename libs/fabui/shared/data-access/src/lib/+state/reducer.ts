import { KeyValue } from '@angular/common';
import { createReducer, on } from '@ngrx/store';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import * as DataAccessActions from './actions';

export const FABUI_FEATURE_KEY = 'fabuiDataAccess';

export interface DataAccessState {
  locationRegionPicklist: KeyValue<string, string>[];
  projectTypePicklist: KeyValue<string, string>[];
  projectSortPicklist: KeyValue<string, string>[];
  buildingTypePicklist: KeyValue<string, string>[];
  materialOptionPicklist: KeyValue<string, string>[];
  materialTypePicklist: KeyValue<string, string>[];
  countryPicklist: KeyValue<string, string>[];
  contractTypePicklist: KeyValue<string, string>[];

  loading: boolean;
  error: any;

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...
  sampleStrings: string[];
  projects: Project[];
  totalProjectCount: number;
  totalActiveProjects: number;
  totalAvgCompletion: number;
  users: User[];
  tasks: Task[];
}

export const initialState: DataAccessState = {
  locationRegionPicklist: [],
  projectTypePicklist: [],
  projectSortPicklist: [],
  buildingTypePicklist: [],
  materialOptionPicklist: [],
  materialTypePicklist: [],
  countryPicklist: [],
  contractTypePicklist: [],

  loading: false,
  error: null,

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...
  sampleStrings: [],
  projects: [],
  totalProjectCount: 0,
  totalActiveProjects: 0,
  totalAvgCompletion: 0,
  users: [],
  tasks: [],
};

export const dataAccessReducer = createReducer(
  initialState,

  // Picklists
  on(DataAccessActions.getPicklists, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.getPicklistsSuccess, (state, { lists }) => ({
    ...state,
    locationRegionPicklist: lists.find((l) => l.listName === 'locationRegion')?.list || [],
    projectTypePicklist: lists.find((l) => l.listName === 'projectType')?.list || [],
    projectSortPicklist: lists.find((l) => l.listName === 'projectSortOption')?.list || [],
    buildingTypePicklist: lists.find((l) => l.listName === 'buildingType')?.list || [],
    materialOptionPicklist: lists.find((l) => l.listName === 'materialOption')?.list || [],
    materialTypePicklist: lists.find((l) => l.listName === 'materialType')?.list || [],
    countryPicklist: lists.find((l) => l.listName === 'country')?.list || [],
    contractTypePicklist: lists.find((l) => l.listName === 'contractType')?.list || [],
    loading: false,
    error: null,
  })),
  on(DataAccessActions.getPicklistsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // *** IMPORTANT ***
  // The following are currently only used by the Sandbox projects-demo componentand and will be dropped in the future...
  on(DataAccessActions.getSampleStringsSuccess, (state, { strings }) => ({
    ...state,
    sampleStrings: strings,
    error: null,
  })),
  on(DataAccessActions.getSampleStringsFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  // Projects
  on(DataAccessActions.getProjects, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    DataAccessActions.getProjectsSuccess,
    (state, { projects, totalCount, totalActiveProjects, totalAvgCompletion, append }) => ({
      ...state,
      projects: append ? [...state.projects, ...projects] : projects, // Append if loading more pages
      totalProjectCount: totalCount,
      totalActiveProjects: totalActiveProjects,
      totalAvgCompletion: totalAvgCompletion,
      loading: false,
      error: null,
    })
  ),
  on(DataAccessActions.getProjectsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Users
  on(DataAccessActions.getUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.getUsersSuccess, (state, { users }) => ({
    ...state,
    users,
    loading: false,
    error: null,
  })),
  on(DataAccessActions.getUsersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Tasks
  on(DataAccessActions.getTasks, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.getTasksSuccess, (state, { tasks }) => ({
    ...state,
    tasks,
    loading: false,
    error: null,
  })),
  on(DataAccessActions.getTasksFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create Project
  on(DataAccessActions.createProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.createProjectSuccess, (state, { project }) => ({
    ...state,
    projects: [...state.projects, project],
    loading: false,
    error: null,
  })),
  on(DataAccessActions.createProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete Project
  on(DataAccessActions.deleteProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(DataAccessActions.deleteProjectSuccess, (state, { project }) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== project.id)],
    loading: false,
    error: null,
  })),
  on(DataAccessActions.deleteProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
