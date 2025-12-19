import { createAction, props } from '@ngrx/store';
import { Project } from '../models/project.model';
import { User } from '../models/user.model';
import { Task } from '../models/task.model';

export const getSampleStrings = createAction('[Projects] Get Sample Strings');
export const getSampleStringsSuccess = createAction('[Projects] Get Sample Strings Success', props<{ strings: string[] }>());
export const getSampleStringsFailure = createAction('[Projects] Get Sample Strings Failure', props<{ error: any }>());

export const getProjects = createAction('[Projects] Get Projects', props<{ page?: number, pageSize?: number }>());
export const getProjectsSuccess = createAction('[Projects] Get Projects Success', props<{ projects: Project[], totalCount: number, totalActiveProjects: number, totalAvgCompletion: number, append?: boolean }>());
export const getProjectsFailure = createAction('[Projects] Get Projects Failure', props<{ error: any }>());
export const getUsers = createAction('[Projects] Get Users');
export const getUsersSuccess = createAction('[Projects] Get Users Success', props<{ users: User[] }>());
export const getUsersFailure = createAction('[Projects] Get Users Failure', props<{ error: any }>());

export const getTasks = createAction('[Projects] Get Tasks');
export const getTasksSuccess = createAction('[Projects] Get Tasks Success', props<{ tasks: Task[] }>());
export const getTasksFailure = createAction('[Projects] Get Tasks Failure', props<{ error: any }>());

export const createProject = createAction('[Projects] Create Project', props<{ project: Partial<Project> }>());
export const createProjectSuccess = createAction('[Projects] Create Project Success', props<{ project: Project }>());
export const createProjectFailure = createAction('[Projects] Create Project Failure', props<{ error: any }>());

export const deleteProject = createAction('[Projects] Delete Project', props<{ project: Project }>());
export const deleteProjectSuccess = createAction('[Projects] Delete Project Success', props<{ project: Project }>());
export const deleteProjectFailure = createAction('[Projects] Delete Project Failure', props<{ error: any }>());