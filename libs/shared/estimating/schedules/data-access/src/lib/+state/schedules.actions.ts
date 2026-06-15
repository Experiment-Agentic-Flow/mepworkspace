import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { AISchedule, Designation, ScheduleCategory, AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/schedules/model';

export const showAISchedulesPreviewPanel = createAction('[AISchedules] Show AI Schedules Preview Panel');

export const drawingSelected = createAction('[AISchedules] Drawing Selected', props<{ drawing: Drawing }>());

export const getAiDesignationsReturned = createAction(
  '[AI Designations] Get AI Designations Returned',
  props<{ aiSchedule: AISchedule, listCategories: string[] }>()
);

export const getAiDesignationsNoResultsFound = createAction(
  '[AI Designations] Get AI Designations No Results Found',
  props<{ aiSchedule: AISchedule }>()
);

export const getAiDesignationsSuccess = createAction(
  '[AI Designations] Get AI Designations Success',
  props<{ listName: string, scheduleId?: string, drawingId: string }>()
);

export const getAiDesignations = createAction(
  '[AI Designations] Get AI Designations',
  props<{ aiDesignationsRequest: AiDesignationsOrchestrationRequest }>()
);

export const getAiDesignationsStarted = createAction('[AI Designations] Get AI Designations started');

export const getAiDesignationsFailed = createAction(
  '[AI Designations] Get AI Designations failed',
  props<{ aiSchedule: AISchedule }>()
);

export const aiDesignationKeyChanged = createAction(
  '[AI Designations] Key Changed',
  props<{ scheduleId: string; designationId: string; newKey: string }>()
);

export const aiDesignationDescriptionChanged = createAction(
  '[AI Designations] Description Changed',
  props<{ scheduleId: string; designationId: string; newDescription: string }>()
);

export const createAiDesignationsAndContentList = createAction(
  '[AI Designations] Create AI Designations',
  props<{
    estimateId: string;
    listCategories: string;
    schedules: Array<{
      designations: Designation[];
      contentList: ContentList;
      drawingId: string;
    }>;
  }>()
);

export const createAiDesignationsAndContentListStarted = createAction(
 '[AI Designations] Create AI Designations and Content List Started',
);

export const createAiDesignationsSuccess = createAction(
  '[AI Designations] Create AI Designations Success',
  props<{ drawingId: string, description: string, listId: string }>()
);

export const createAiDesignationsFailed = createAction(
  '[AI Designations] Create AI Designations Failed',
  props<{ correlationId: string, description: string, errorMessage: string }>()
);

export const deleteScannedSchedule = createAction(
  '[AI Designations] Delete Scanned Schedule',
  props<{ drawingId: string; itemId: string }>()
);

export const deleteAllSchedules = createAction('[AI Designations] Delete All Schedules');

export const updateScheduleCategory = createAction(
  '[AI Designations] Update Schedule Category',
  props<{ scheduleId: string; newCategory: ScheduleCategory }>()
);

export const loadSchedules = createAction(
  '[AI Designations] Load Schedules',
  props<{ estimateId: string; listCategories: string[][] }>()
);

export const loadSchedulesSuccess = createAction(
  '[AI Designations] Load Schedules Success',
  props<{ schedules: AISchedule[]}>()
);

export const loadSchedulesFailed = createAction(
  '[AI Designations] Load Schedules Failed' 
);

export const createSchedulesComplete = createAction(
  '[AI Designations] Create Schedules Complete'
);

export const cancelAllScannedSchedules = createAction(
  '[AI Designations] Cancel All Scanned Schedules',
);

export const deleteLoadedScheduleSuccess = createAction(
  '[AI Designations] Delete Loaded Schedule Success',
  props<{ listId: string }>()
);

export const deleteDesignationFromLoadedSchedule = createAction(
  '[AI Designations] Delete Designation From Loaded Schedule',
  props<{ assemblyId: string }>()
);