import { AISchedule } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';
import {AiDesignationsOrchestrationRequest} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Designation } from 'libs/shared/estimating/custom-assemblies/model/src/lib/models/designation.model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

export const drawingSelected = createAction('[AISchedules] Drawing Selected', props<{ drawing: Drawing }>());

export const getAiDesignationsReturned = createAction(
  '[AISchedules] Get AISchedules Returned', 
  props<{ aiSchedule: AISchedule }>()
);

export const getAiDesignationsSuccess = createAction(
  '[AISchedules] Get AISchedules Success', 
  props<{ listName: string}>()
);

export const orchestrateGetAiDesignations = createAction(
  '[Designations AI Orchestrator] Get AI Designations',
  props<{ aiDesignationsRequest: AiDesignationsOrchestrationRequest }>()
);

export const getAiDesignationsStarted = createAction(
 '[Designations AI Orchestrator] Get AI Designations started',
);

export const getAiDesignationsFailed = createAction(
   '[Designations AI Orchestrator] Get AI Designations failed',
  props<{ errorMessage: string }>()
);

export const aiDesignationDescriptionChanged = createAction(
   '[Designations AI Orchestrator] AI Designation Description Changed',
  props<{scheduleId: string, designationId: string, newDescription: string }>()
);

export const createAiDesignations = createAction(
  '[Designations AI Orchestrator] Create AI Designations',
  props<{ estimateId: string, designations: Designation[], contentList: ContentList, listCategories: string, drawingId: string }>()
);

export const createAiDesignationsSuccess = createAction(
  '[Designations AI Orchestrator] Create AI Designations Success',
  props<{ drawingId: string }>()
);

export const createAiDesignationsCancelled = createAction(
  '[Designations AI Orchestrator] Create AI Designations Cancelled',
  props<{ drawingId: string }>()
);




