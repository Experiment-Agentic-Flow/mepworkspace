import { Project } from '@hcworkspace/fabui/projects/models';
import { createAction, props } from '@ngrx/store';

export const getProjects = createAction('[CorsaProjects] Get Projects', props<{ page?: number; pageSize?: number }>());
export const getProjectsSuccess = createAction(
  '[Projects] Get Projects Success',
  props<{
    projects: Project[];
    totalCount: number;
    totalActiveProjects: number;
    totalAvgCompletion: number;
    append?: boolean;
  }>()
);
export const getProjectsFailure = createAction('[CorsaProjects] Get Projects Failure', props<{ error: any }>());

export const createProject = createAction('[CorsaProjects] Create Project', props<{ project: Partial<Project> }>());
export const createProjectSuccess = createAction(
  '[CorsaProjects] Create Project Success',
  props<{ project: Project }>()
);
export const createProjectFailure = createAction('[CorsaProjects] Create Project Failure', props<{ error: any }>());

export const deleteProject = createAction('[CorsaProjects] Delete Project', props<{ project: Project }>());
export const deleteProjectSuccess = createAction(
  '[CorsaProjects] Delete Project Success',
  props<{ project: Project }>()
);
export const deleteProjectFailure = createAction('[CorsaProjects] Delete Project Failure', props<{ error: any }>());
