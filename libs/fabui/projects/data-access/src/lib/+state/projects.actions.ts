import { createAction, props } from '@ngrx/store';
import { Project } from './../../../../model/src/lib/models/project.model'; //add path to tsconfig

export const getProjects = createAction('[Projects] Get Projects', props<{ page?: number, pageSize?: number }>());
export const getProjectsSuccess = createAction('[Projects] Get Projects Success', props<{ projects: Project[], totalCount: number, totalActiveProjects: number, totalAvgCompletion: number, append?: boolean }>());
export const getProjectsFailure = createAction('[Projects] Get Projects Failure', props<{ error: any }>());

export const createProject = createAction('[Projects] Create Project', props<{ project: Partial<Project> }>());
export const createProjectSuccess = createAction('[Projects] Create Project Success', props<{ project: Project }>());
export const createProjectFailure = createAction('[Projects] Create Project Failure', props<{ error: any }>());

export const deleteProject = createAction('[Projects] Delete Project', props<{ project: Project }>());
export const deleteProjectSuccess = createAction('[Projects] Delete Project Success', props<{ project: Project }>());
export const deleteProjectFailure = createAction('[Projects] Delete Project Failure', props<{ error: any }>());