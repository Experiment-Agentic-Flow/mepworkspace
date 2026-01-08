// *** IMPORTANT ***
// shared/data-access is currently only used by the Sandbox projects-demo component.
// The reducer 'on' tests below will be dropped in the future.

import { createReducer, on } from '@ngrx/store';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';
import * as DataAccessActions from './actions';

export const FABUI_FEATURE_KEY = 'fabuiDataAccess';

export interface DataAccessState {
  sampleStrings: string[];
  projects: Project[];
  totalProjectCount: number;
  totalActiveProjects: number;
  totalAvgCompletion: number;
  users: User[];
  tasks: Task[];
  loading: boolean;
  error: any;
}

export const initialState: DataAccessState = {
  sampleStrings: [],
  projects: [],
  totalProjectCount: 0,
  totalActiveProjects: 0,
  totalAvgCompletion: 0,
  users: [],
  tasks: [],
  loading: false,
  error: null,
};

export const dataAccessReducer = createReducer(
  initialState,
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
  on(DataAccessActions.getProjectsSuccess, (state, { projects, totalCount, totalActiveProjects, totalAvgCompletion, append }) => ({
    ...state,
    projects: append ? [...state.projects, ...projects] : projects, // Append if loading more pages
    totalProjectCount: totalCount,
    totalActiveProjects: totalActiveProjects,
    totalAvgCompletion: totalAvgCompletion,
    loading: false,
    error: null,
  })),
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
