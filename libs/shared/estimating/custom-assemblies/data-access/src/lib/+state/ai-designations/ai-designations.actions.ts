import { AISchedule } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';
import {AiDesignationsOrchestrationRequest} from '@hcworkspace/shared/estimating/custom-assemblies/model';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

export const drawingSelected = createAction('[AISchedules] Drawing Selected', props<{ drawing: Drawing }>());


//AI Designations
//Temoprary actions to get AISchedules these will be replaced with a more specific action later
export const getAiDesignations = createAction('[AISchedules] Get AISchedules', props<{ drawingUrl: string }>());
export const getAiDesignationsSuccess = createAction('[AISchedules] Get AISchedules Success', props<{ aiSchedules: AISchedule[] }>());

export const startGetAiDesignations = createAction(
  '[Designations AI Orchestrator] Start Get AI Designations',
  props<{ aiDesignationsRequest: AiDesignationsOrchestrationRequest }>()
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


