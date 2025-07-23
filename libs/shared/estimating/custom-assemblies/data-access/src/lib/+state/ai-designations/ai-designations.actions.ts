import {
  AISchedule,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createAction, props } from '@ngrx/store';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

//AI Schedules
//Temoprary actions to get AISchedules these will be replaced with a more specific action later
export const getAISchedules = createAction('[AISchedules] Get AISchedules', props<{ drawingId: string }>());
export const getAISchedulesSuccess = createAction('[AISchedules] Get AISchedules Success', props<{ aiSchedules: AISchedule[] }>());


