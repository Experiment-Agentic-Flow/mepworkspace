import { createAction, props } from '@ngrx/store';
import { Project, ProjectCalculation } from '../models/project.models';

export const initPage = createAction('[Project Page] Init'); //TODO: Check if this can be removed too.
export const initializeProject = createAction('[Initialize Project] Initialize', props<{ projectId: string }>());
export const initializeProjectSuccess = createAction(
  '[Project] Init Success',
  props<{ projectId: string; project: Project }>()
);
export const initializeProjectFailure = createAction('[Project] Init Failure', props<{ error: any }>());

export const initializeProjectCalculation = createAction(
  '[Initialize Project Calculation] Initialize',
  props<{ projectId: string }>()
);
export const initializeProjectCalculationSuccess = createAction(
  '[Project Calculation] Init Success',
  props<{ projectId: string; projectCalculation: ProjectCalculation }>()
);
export const initializeProjectCalculationFailure = createAction(
  '[Project Calculation] Init Failure',
  props<{ error: any }>()
);

export const initializeMyProjects = createAction('[Initialize My Projects] Initialize');
export const initializeMyProjectsSuccess = createAction(
  '[My Projects] Init Success',
  props<{ projectIds: string[] }>()
);
export const initializeMyProjectsFailure = createAction('[My Projects] Init Failure', props<{ error: any }>());

export const deleteProject = createAction('[Delete Project] Trigger', props<{ projectId: string }>());
export const deleteProjectSuccess = createAction('[Delete Project] Success', props<{ projectId: string }>());
export const deleteProjectFailure = createAction('[Delete Project] Failure', props<{ error: any }>());

export const deleteComponent = createAction(
  '[Delete Component] Trigger',
  props<{ projectId: string; componentId: string }>()
);
export const deleteComponentSuccess = createAction(
  '[Delete Component] Success',
  props<{ projectId: string; componentId: string }>()
);
export const deleteComponentFailure = createAction('[Delete Component] Failure', props<{ error: any }>());

export const addComponent = createAction(
  '[Add Component] Trigger',
  props<{ projectId: string; componentType: string }>()
);
export const addComponentSuccess = createAction(
  '[Add Component] Success',
  props<{ projectId: string; componentId: string; componentType: string }>()
);
export const addComponentFailure = createAction('[Add Component] Failure', props<{ error: any }>());

export const createProject = createAction('[Create Project] Trigger', props<{ name: string; regulation: number }>());
export const createProjectSuccess = createAction('[Create Project] Success', props<{ projectId: string }>());
export const createProjectFailure = createAction('[Create Project] Failure', props<{ error: any }>());

export const createConnection = createAction(
  '[Create Connection] Trigger',
  props<{
    projectId: string;
    component1Id: string;
    component1ConnectorId: string;
    component2Id: string;
    component2ConnectorId: string;
  }>()
);
export const createConnectionSuccess = createAction('[Create Connection] Success', props<{ projectId: string }>());
export const createConnectionFailure = createAction('[Create Connection] Failure', props<{ error: any }>());

export const deleteConnection = createAction(
  '[Delete Connection] Trigger',
  props<{
    projectId: string;
    component1Id: string;
    component1ConnectorId: string;
    component2Id: string;
    component2ConnectorId: string;
  }>()
);
export const deleteConnectionSuccess = createAction('[Delete Connection] Success', props<{ projectId: string }>());
export const deleteConnectionFailure = createAction('[Delete Connection] Failure', props<{ error: any }>());

export const requestCalculate = createAction(
  '[Request Calculate] Trigger',
  props<{ projectId: string; networkIds: string[] }>()
);
export const requestCalculateSuccess = createAction('[Request Calculate] Success', props<{ response: string }>());
export const requestCalculateFailure = createAction('[Request Calculate] Failure', props<{ error: any }>());
