import { PaginationMetadata, Project, TCProject } from '@hcworkspace/fabui/projects/models';
import { createReducer, on } from '@ngrx/store';
import * as ProjectsActions from './projects.actions';

export const PROJECTS_FEATURE_KEY = 'fabProjects';

export interface ProjectsState {
  tcProjects: TCProject[];
  projects: Project[];
  latestProjectColor: string | null;
  selectedProject: Project | null;
  selectedProjectLoading: boolean;
  totalProjectCount: number;
  totalAssembliesCount: number;
  totalActiveProjects: number;
  totalAvgCompletion: number;
  pagination: PaginationMetadata | null;
  loading: boolean;
  error: any;
}

export const initialState: ProjectsState = {
  tcProjects: [],
  projects: [],
  latestProjectColor: null,
  selectedProject: null,
  selectedProjectLoading: false,
  totalProjectCount: 0,
  totalAssembliesCount: 0,
  totalActiveProjects: 0,
  totalAvgCompletion: 0,
  pagination: null,
  loading: false,
  error: null,
};

export const projectsReducer = createReducer(
  initialState,

  // Get Trimble Connect Projects
  on(ProjectsActions.getTCProjects, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.getTCProjectsSuccess, (state, { tcProjects }) => ({
    ...state,
    tcProjects,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.getTCProjectsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Get Corsa Projects
  on(ProjectsActions.getProjects, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    ProjectsActions.getProjectsSuccess,
    (
      state,
      { projects, pagination, append, totalProjectCount, totalAssembliesCount, totalActiveProjects, totalAvgCompletion }
    ) => ({
      ...state,
      projects: append ? [...state.projects, ...projects] : projects, // Append if loading more pages
      totalProjectCount: totalProjectCount ?? 0,
      totalAssembliesCount: totalAssembliesCount ?? 0,
      totalActiveProjects: totalActiveProjects ?? 0,
      totalAvgCompletion: totalAvgCompletion ?? 0,
      pagination,
      loading: false,
      error: null,
    })
  ),
  on(ProjectsActions.getProjectsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Get latest Project color
  on(ProjectsActions.getLatestProjectColor, (state) => ({
    ...state,
    error: null,
  })),
  on(ProjectsActions.getLatestProjectColorSuccess, (state, { color }) => ({
    ...state,
    latestProjectColor: color,
    error: null,
  })),
  on(ProjectsActions.getLatestProjectColorFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  // Get Corsa Project By Id
  on(ProjectsActions.getProjectById, (state) => ({
    ...state,
    selectedProjectLoading: true,
    error: null,
  })),
  on(ProjectsActions.getProjectByIdSuccess, (state, { project }) => ({
    ...state,
    selectedProject: project,
    selectedProjectLoading: false,
    error: null,
  })),
  on(ProjectsActions.getProjectByIdFailure, (state, { error }) => ({
    ...state,
    selectedProjectLoading: false,
    error,
  })),

  // Create Corsa Project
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

  // Update Corsa Project
  on(ProjectsActions.updateProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.updateProjectSuccess, (state, { project }) => {
    const index = state.projects.findIndex((item) => item.id === project.id);
    const updatedProjects =
      index >= 0
        ? state.projects.map((item) => (item.id === project.id ? project : item))
        : [...state.projects, project];

    const selectedProject = state.selectedProject?.id === project.id ? project : state.selectedProject;

    return {
      ...state,
      projects: updatedProjects,
      selectedProject,
      loading: false,
      error: null,
    };
  }),
  on(ProjectsActions.updateProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete Corsa Project
  on(ProjectsActions.deleteProject, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(ProjectsActions.deleteProjectSuccess, (state, { id }) => ({
    ...state,
    projects: [...state.projects.filter((p) => p.id !== id)],
    selectedProject: state.selectedProject?.id === id ? null : state.selectedProject,
    loading: false,
    error: null,
  })),
  on(ProjectsActions.deleteProjectFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  }))
);
