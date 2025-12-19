import { createReducer, on } from '@ngrx/store';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';
import * as ProjectsActions from './actions';

export const PROJECTS_FEATURE_KEY = 'projectsDataAccess';

export interface ProjectsState {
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

export const initialState: ProjectsState = {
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

export const projectsReducer = createReducer(
  initialState,
  on(ProjectsActions.getSampleStringsSuccess, (state, { strings }) => ({
    ...state,
    sampleStrings: strings,
    error: null,
  })),
  on(ProjectsActions.getSampleStringsFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  // Projects
  on(ProjectsActions.getProjects, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.getProjectsSuccess, (state, { projects, totalCount, totalActiveProjects, totalAvgCompletion, append }) => ({
    ...state,
    projects: append ? [...state.projects, ...projects] : projects, // Append if loading more pages
    totalProjectCount: totalCount,
    totalActiveProjects: totalActiveProjects,
    totalAvgCompletion: totalAvgCompletion,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.getProjectsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Users
  on(ProjectsActions.getUsers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.getUsersSuccess, (state, { users }) => ({
    ...state,
    users,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.getUsersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Tasks
  on(ProjectsActions.getTasks, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.getTasksSuccess, (state, { tasks }) => ({
    ...state,
    tasks,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.getTasksFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create Project
  on(ProjectsActions.createProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.createProjectSuccess, (state, { project }) => ({
    ...state,
    projects: [...state.projects, project],
    loading: false,
    error: null,
  })),
  on(ProjectsActions.createProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete Project
  on(ProjectsActions.deleteProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, { project }) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== project.id)],
    loading: false,
    error: null,
  })),
  on(ProjectsActions.deleteProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
