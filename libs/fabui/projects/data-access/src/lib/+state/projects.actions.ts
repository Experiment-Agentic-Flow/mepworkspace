import {
  CreateProjectRequest,
  PaginationMetadata,
  Project,
  SearchProjectsRequest,
  TCProject,
  UpdateProjectRequest,
} from '@hcworkspace/fabui/projects/models';
import { createAction, props } from '@ngrx/store';

// Trimble Connect Projects
export const getTCProjects = createAction('[FabProjects] Get TC Projects', props<{ apiMessagesContext?: string }>());
export const getTCProjectsSuccess = createAction(
  '[Projects] Get TC Projects Success',
  props<{ tcProjects: TCProject[] }>()
);
export const getTCProjectsFailure = createAction('[FabProjects] Get TC Projects Failure', props<{ error: any }>());

// Corsa Projects
export const getProjects = createAction(
  '[FabProjects] Get Projects',
  props<{ page?: number; pageSize?: number; request?: Partial<SearchProjectsRequest>; apiMessagesContext?: string }>()
);
export const getProjectsSuccess = createAction(
  '[Projects] Get Projects Success',
  props<{
    projects: Project[];
    pagination: PaginationMetadata;
    append?: boolean;
    totalProjectCount?: number;
    totalAssembliesCount?: number;
    totalActiveProjects?: number;
    totalAvgCompletion?: number;
  }>()
);
export const getProjectsFailure = createAction('[FabProjects] Get Projects Failure', props<{ error: any }>());

export const getLatestProjectColor = createAction(
  '[FabProjects] Get Latest Project Color',
  props<{ apiMessagesContext?: string }>()
);
export const getLatestProjectColorSuccess = createAction(
  '[FabProjects] Get Latest Project Color Success',
  props<{ color: string | null }>()
);
export const getLatestProjectColorFailure = createAction(
  '[FabProjects] Get Latest Project Color Failure',
  props<{ error: any }>()
);

export const getProjectById = createAction(
  '[FabProjects] Get Project By Id',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const getProjectByIdSuccess = createAction(
  '[FabProjects] Get Project By Id Success',
  props<{ project: Project }>()
);
export const getProjectByIdFailure = createAction('[FabProjects] Get Project By Id Failure', props<{ error: any }>());

export const createProject = createAction(
  '[FabProjects] Create Project',
  props<{ project: CreateProjectRequest; apiMessagesContext?: string }>()
);
export const createProjectSuccess = createAction('[FabProjects] Create Project Success', props<{ project: Project }>());
export const createProjectFailure = createAction('[FabProjects] Create Project Failure', props<{ error: any }>());

export const updateProject = createAction(
  '[FabProjects] Update Project',
  props<{ id: string; project: UpdateProjectRequest; apiMessagesContext?: string }>()
);
export const updateProjectSuccess = createAction('[FabProjects] Update Project Success', props<{ project: Project }>());
export const updateProjectFailure = createAction('[FabProjects] Update Project Failure', props<{ error: any }>());

export const deleteProject = createAction(
  '[FabProjects] Delete Project',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const deleteProjectSuccess = createAction('[FabProjects] Delete Project Success', props<{ id: string }>());
export const deleteProjectFailure = createAction('[FabProjects] Delete Project Failure', props<{ error: any }>());
