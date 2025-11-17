import { AISchedule, Designation } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';
import { AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

export const drawingSelected = createAction('[AISchedules] Drawing Selected', props<{ drawing: Drawing }>());

export const getAiDesignationsReturned = createAction(
  '[AI Designations] Get AI Designations Returned',
  props<{ aiSchedule: AISchedule }>()
);

export const getAiDesignationsNoResultsFound = createAction(
  '[AI Designations] Get AI Designations No Results Found',
  props<{ aiSchedule: AISchedule }>()
);

export const getAiDesignationsSuccess = createAction(
  '[AI Designations] Get AI Designations Success',
  props<{ listName: string }>()
);

export const orchestrateGetAiDesignations = createAction(
  '[AI Designations] Get AI Designations',
  props<{ aiDesignationsRequest: AiDesignationsOrchestrationRequest }>()
);

export const getAiDesignationsStarted = createAction('[AI Designations] Get AI Designations started');

export const getAiDesignationsFailed = createAction(
  '[AI Designations] Get AI Designations failed',
  props<{ aiSchedule: AISchedule }>()
);

export const aiDesignationDescriptionChanged = createAction(
  '[AI Designations] Description Changed',
  props<{ scheduleId: string; designationId: string; newDescription: string }>()
);

export const createAiDesignationsAndContentList = createAction(
  '[AI Designations] Create AI Designations',
  props<{
    estimateId: string;
    designations: Designation[];
    contentList: ContentList;
    listCategories: string;
    drawingId: string;
  }>()
);

export const createAiDesignationsAndContentListStarted = createAction(
 '[AI Designations] Create AI Designations and Content List Started',
);

export const createAiDesignationsSuccess = createAction(
  '[AI Designations] Create AI Designations Success',
  props<{ drawingId: string }>()
);

export const createAiDesignationsCancelled = createAction(
  '[AI Designations] Create AI Designations Cancelled',
  props<{ drawingId: string }>()
);

export const deleteAllSchedules = createAction('[AI Designations] Delete All Schedules');

export const updateScheduleCategory = createAction(
  '[AI Designations] Update Schedule Category',
  props<{ scheduleId: string; newCategory: ScheduleCategory }>()
);
