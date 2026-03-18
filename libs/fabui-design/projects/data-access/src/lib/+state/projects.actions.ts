import { Project, ProjectAggregateStats } from '@hcworkspace/fabui-design/projects/models';
import { SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { createAction, props } from '@ngrx/store';

export const getProjects = createAction('[FabProjects] Get Projects', props<{ page?: number; pageSize?: number }>());
export const getProjectsSuccess = createAction(
  '[Projects] Get Projects Success',
  props<{
    response: SearchResponse<Project, ProjectAggregateStats>;
    append?: boolean;
  }>()
);
export const getProjectsFailure = createAction('[FabProjects] Get Projects Failure', props<{ error: unknown }>());

export const createProject = createAction('[FabProjects] Create Project', props<{ project: Partial<Project> }>());
export const createProjectSuccess = createAction('[FabProjects] Create Project Success', props<{ project: Project }>());
export const createProjectFailure = createAction('[FabProjects] Create Project Failure', props<{ error: unknown }>());

export const updateProject = createAction(
  '[FabProjects] Update Project',
  props<{ id: string; project: Partial<Project> }>()
);
export const updateProjectSuccess = createAction('[FabProjects] Update Project Success', props<{ project: Project }>());
export const updateProjectFailure = createAction('[FabProjects] Update Project Failure', props<{ error: unknown }>());

export const deleteProject = createAction('[FabProjects] Delete Project', props<{ project: Project }>());
export const deleteProjectSuccess = createAction('[FabProjects] Delete Project Success', props<{ project: Project }>());
export const deleteProjectFailure = createAction('[FabProjects] Delete Project Failure', props<{ error: unknown }>());
