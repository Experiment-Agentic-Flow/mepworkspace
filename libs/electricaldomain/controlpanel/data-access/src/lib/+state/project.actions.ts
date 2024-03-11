import { createAction, props } from '@ngrx/store';
import { Project } from '../models/project.models';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

export const initPage = createAction('[Project Page] Init'); //TODO: Check if this can be removed too.
export const initializeProject = createAction('[Initialize Project] Initialize', props<{projectId: string}>());
export const initializeProjectSuccess = createAction('[Project] Init Success', props<{projectId: string, project: Project}>());
export const initializeProjectFailure = createAction('[Project] Init Failure', props<{error: any}>());

export const deleteComponent = createAction('[Delete Component] Trigger', props<{projectId: string, componentId: string}>());
export const deleteComponentSuccess = createAction('[Delete Component] Success', props<{projectId: string, componentId: string}>());
export const deleteComponentFailure = createAction('[Delete Component] Failure', props<{error: any}>());

export const addComponent = createAction('[Add Component] Trigger', props<{projectId: string, componentType: string}>());
export const addComponentSuccess = createAction('[Add Component] Success', props<{projectId: string, componentId: string, componentType: string}>());
export const addComponentFailure = createAction('[Add Component] Failure', props<{error: any}>());

export const createProject = createAction('[Create Project] Trigger', props<{name: string, regulation: number}>());
export const createProjectSuccess = createAction('[Create Project] Success', props<{projectId: string}>());
export const createProjectFailure = createAction('[Create Project] Failure', props<{error: any}>());