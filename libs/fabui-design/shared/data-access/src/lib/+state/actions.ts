import { createAction, props } from '@ngrx/store';
import { SearchResponse } from '@hcworkspace/fabui-design/shared/util';
import { Project } from '../models/project.model';
import { Task } from '../models/task.model';
import { User } from '../models/user.model';
import { ProjectAggregateStats } from './service';

export const getPicklists = createAction('[FabShared] Get Picklists', props<{ listNames: string[] }>());
export const getPicklistsSuccess = createAction(
  '[FabShared] Get Picklists Success',
  props<{
    lists: {
      listName: string;
      list: { key: string; value: string }[];
    }[];
  }>()
);
export const getPicklistsFailure = createAction('[FabShared] Get Picklists Failure', props<{ error: any }>());

// *** IMPORTANT ***
// shared/data-access is currently only used by the Sandbox projects component.
// The actions below will be dropped in the future.

export const getSampleStrings = createAction('[DataAccess] Get Sample Strings');
export const getSampleStringsSuccess = createAction(
  '[DataAccess] Get Sample Strings Success',
  props<{ strings: string[] }>()
);
export const getSampleStringsFailure = createAction('[DataAccess] Get Sample Strings Failure', props<{ error: any }>());

export const getProjects = createAction('[DataAccess] Get Projects', props<{ page?: number; pageSize?: number }>());
export const getProjectsSuccess = createAction(
  '[DataAccess] Get Projects Success',
  props<{
    response: SearchResponse<Project, ProjectAggregateStats>;
    append?: boolean;
  }>()
);
export const getProjectsFailure = createAction('[DataAccess] Get Projects Failure', props<{ error: any }>());

export const getUsers = createAction('[DataAccess] Get Users');
export const getUsersSuccess = createAction('[DataAccess] Get Users Success', props<{ users: User[] }>());
export const getUsersFailure = createAction('[DataAccess] Get Users Failure', props<{ error: any }>());

export const getTasks = createAction('[DataAccess] Get Tasks');
export const getTasksSuccess = createAction('[DataAccess] Get Tasks Success', props<{ tasks: Task[] }>());
export const getTasksFailure = createAction('[DataAccess] Get Tasks Failure', props<{ error: any }>());

export const createProject = createAction('[DataAccess] Create Project', props<{ project: Partial<Project> }>());
export const createProjectSuccess = createAction('[DataAccess] Create Project Success', props<{ project: Project }>());
export const createProjectFailure = createAction('[DataAccess] Create Project Failure', props<{ error: any }>());

export const updateProject = createAction(
  '[DataAccess] Update Project',
  props<{ id: string; project: Partial<Project> }>()
);
export const updateProjectSuccess = createAction('[DataAccess] Update Project Success', props<{ project: Project }>());
export const updateProjectFailure = createAction('[DataAccess] Update Project Failure', props<{ error: any }>());

export const deleteProject = createAction('[DataAccess] Delete Project', props<{ project: Project }>());
export const deleteProjectSuccess = createAction('[DataAccess] Delete Project Success', props<{ project: Project }>());
export const deleteProjectFailure = createAction('[DataAccess] Delete Project Failure', props<{ error: any }>());
