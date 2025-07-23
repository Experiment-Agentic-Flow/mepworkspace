import { AISchedule } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

export const drawingSelected = createAction('[AISchedules] Drawing Selected', props<{ drawing: Drawing }>());


//AI Schedules
//Temoprary actions to get AISchedules these will be replaced with a more specific action later
export const getAISchedules = createAction('[AISchedules] Get AISchedules', props<{ drawingId: string }>());
export const getAISchedulesSuccess = createAction('[AISchedules] Get AISchedules Success', props<{ aiSchedules: AISchedule[] }>());


