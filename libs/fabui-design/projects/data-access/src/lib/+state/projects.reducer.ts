import { Project, ProjectAggregateStats } from '@hcworkspace/fabui-design/projects/models';
import { PaginationMetadata } from '@hcworkspace/fabui-design/shared/util';
import { createReducer, on } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'fabProjects';

export interface ProjectsState {
  projects: Project[];
  pagination: PaginationMetadata | null;
  stats: ProjectAggregateStats | null;
  loading: boolean;
  error: unknown | null;
}

export const initialState: ProjectsState = {
  projects: [],
  pagination: null,
  stats: null,
  loading: false,
  error: null,
};

export const projectsReducer = createReducer(
  initialState,

  // Get Projects
  on(ProjectsActions.getProjects, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.getProjectsSuccess, (state, { response, append }) => ({
    ...state,
    projects: append ? [...state.projects, ...response.data] : response.data,
    pagination: response.pagination,
    stats: response.meta ?? null,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.getProjectsFailure, (state, { error }) => ({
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
    pagination: state.pagination
      ? { ...state.pagination, totalItems: state.pagination.totalItems + 1 }
      : null,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.createProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update Project
  on(ProjectsActions.updateProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.updateProjectSuccess, (state, { project }) => ({
    ...state,
    projects: state.projects.map((p) => (p.id === project.id ? { ...p, ...project } : p)),
    loading: false,
    error: null,
  })),
  on(ProjectsActions.updateProjectFailure, (state, { error }) => ({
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
