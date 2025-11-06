import { Action, createReducer, on } from '@ngrx/store';
import * as AiDesignationsActions from './ai-designations.actions';
import { AISchedule } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export const SCHEDULES_FEATURE_KEY = 'schedules';

export interface SchedulesState {
   aiSchedules: AISchedule[];
  showAISchedulesPreviewPanel: boolean;
  aiSelectedDrawing: Drawing;
  currentSchedule: AISchedule;
  aiSchedulesInProgress: string[]; //list of drawing ids that are in progress for AI Schedule generation
}

export interface SchedulesPartialState {
  readonly [SCHEDULES_FEATURE_KEY]: SchedulesState;
}

export const initialState: SchedulesState = {
  aiSchedules: [],
  showAISchedulesPreviewPanel: false,
  aiSelectedDrawing: null, // Drawing selected for AI Schedules
  currentSchedule: null,
  aiSchedulesInProgress: [],
};

const schedulesReducer = createReducer(
  initialState,
   on(AiDesignationsActions.showAISchedulesPreviewPanel, (state) => {
    return {
      ...state,
      showAISchedulesPreviewPanel: !state.showAISchedulesPreviewPanel,
    };
  }),
  on(AiDesignationsActions.drawingSelected, (state, action) => {
    return {
      ...state,
      aiSelectedDrawing: action.drawing,
    };
  }),
  on(AiDesignationsActions.getAiDesignationsReturned, (state, action) => {
    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (drawingId) => drawingId !== action.aiSchedule.drawingId
    );

    return {
      ...state,
      currentSchedule: { ...action.aiSchedule },
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(AiDesignationsActions.orchestrateGetAiDesignations, (state, action) => {
    return {
      ...state,
      aiSchedulesInProgress: [...state.aiSchedulesInProgress, action.aiDesignationsRequest.drawingId],
    };
  }),
  on(AiDesignationsActions.getAiDesignationsSuccess, (state, action) => {
    const currentSchedule = { ...state.currentSchedule, name: action.listName };

    const aiSchedulesFiltered = state.aiSchedules.filter(
      (schedule) => schedule.drawingId !== currentSchedule.drawingId
    );

    return {
      ...state,
      aiSchedules: [...aiSchedulesFiltered, currentSchedule],
      showAISchedulesPreviewPanel: true,
      currentSchedule: null,
    };
  }),
   on(
    AiDesignationsActions.getAiDesignationsNoResultsFound,
    AiDesignationsActions.getAiDesignationsFailed,
    (state, action) => {
      const aiSchedulesFiltered = state.aiSchedules.filter(
        (schedule) => schedule.drawingId !== action.aiSchedule.drawingId
      );

      const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
        (drawingId) => drawingId !== action.aiSchedule.drawingId
      );

      return {
        ...state,
        aiSchedules: [...aiSchedulesFiltered, { ...action.aiSchedule }],
        currentSchedule: null,
        showAISchedulesPreviewPanel: false,
        aiSchedulesInProgress: [...schedulesInProgressFiltered],
      };
    }
  ),
   on(AiDesignationsActions.aiDesignationDescriptionChanged, (state, action) => {
    const updatedSchedules = state.aiSchedules.map((schedule) => {
      if (schedule.id === action.scheduleId) {
        return {
          ...schedule,
          designations: schedule.designations.map((designation) => {
            if (designation.id === action.designationId) {
              return {
                ...designation,
                description: action.newDescription,
              };
            }
            return designation;
          }),
        };
      }
      return schedule;
    });

    return {
      ...state,
      aiSchedules: [...updatedSchedules],
    };
  }),
);

export function reducer(state: SchedulesState | undefined, action: Action) {
  return schedulesReducer(state, action);
}

export { schedulesReducer };