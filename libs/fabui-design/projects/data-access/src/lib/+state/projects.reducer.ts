import { Project } from '@hcworkspace/fabui-design/projects/models';
import { createReducer, on } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'fabProjects';

export interface ProjectsState {
  projects: Project[];
  totalProjectCount: number;
  totalActiveProjects: number;
  totalAvgCompletion: number;
  loading: boolean;
  error: unknown | null;
}

export const initialState: ProjectsState = {
  projects: [],
  totalProjectCount: 0,
  totalActiveProjects: 0,
  totalAvgCompletion: 0,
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
  on(
    ProjectsActions.getProjectsSuccess,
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
    totalProjectCount: state.totalProjectCount + 1,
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
