import { Action, createReducer, on } from '@ngrx/store';
import * as SchedulesActions from './schedules.actions';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AISchedule, AIScheduleStatus } from '@hcworkspace/shared/estimating/schedules/model';

export const SCHEDULES_FEATURE_KEY = 'schedules';

export interface SchedulesState {
  aiSchedules: AISchedule[];
  aiSchedulesCreated: AISchedule[];
  showAISchedulesPreviewPanel: boolean;
  aiSelectedDrawing: Drawing;
  currentSchedule: AISchedule;
  aiSchedulesInProgress: string[]; //list of drawing ids that are in progress for AI Schedule generation
  forceUniqueScheduleNames: boolean;
}

export interface SchedulesPartialState {
  readonly [SCHEDULES_FEATURE_KEY]: SchedulesState;
}

export const initialState: SchedulesState = {
  aiSchedules: [],
  aiSchedulesCreated: [],
  showAISchedulesPreviewPanel: false,
  aiSelectedDrawing: null, // Drawing selected for AI Schedules
  currentSchedule: null,
  aiSchedulesInProgress: [],
  forceUniqueScheduleNames: false,
};

const schedulesReducer = createReducer(
  initialState,
   on(SchedulesActions.showAISchedulesPreviewPanel, (state) => {
    return {
      ...state,
      showAISchedulesPreviewPanel: !state.showAISchedulesPreviewPanel,
    };
  }),
  on(SchedulesActions.drawingSelected, (state, action) => {
    return {
      ...state,
      aiSelectedDrawing: action.drawing,
      currentSchedule: null,
    };
  }),
  on(SchedulesActions.getAiDesignationsReturned, (state, action) => {
    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (drawingId) => drawingId !== action.aiSchedule.drawingId
    );

    return {
      ...state,
      currentSchedule: { ...action.aiSchedule },
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(SchedulesActions.orchestrateGetAiDesignations, (state, action) => {
    return {
      ...state,
      aiSchedulesInProgress: [...state.aiSchedulesInProgress, action.aiDesignationsRequest.drawingId],
      forceUniqueScheduleNames: action.forceUniqueScheduleNames,
    };
  }),
  on(SchedulesActions.getAiDesignationsSuccess, (state, action) => {
    const currentSchedule = { ...state.currentSchedule, name: action.listName };

    return {
      ...state,
      aiSchedules: [...state.aiSchedules, currentSchedule],
      showAISchedulesPreviewPanel: true,
      currentSchedule: currentSchedule,
    };
  }),
   on(
    SchedulesActions.getAiDesignationsNoResultsFound,
    SchedulesActions.getAiDesignationsFailed,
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
   on(SchedulesActions.aiDesignationDescriptionChanged, (state, action) => {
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

    const currentSchedule = updatedSchedules.find((s) => s.id === action.scheduleId) || state.currentSchedule;

    return {
      ...state,
      aiSchedules: [...updatedSchedules],
      currentSchedule: { ...currentSchedule },
    };
  }),
  on(SchedulesActions.updateScheduleCategory, (state, action) => {
    const updatedSchedules = state.aiSchedules.map((schedule) => {
      if (schedule.id === action.scheduleId) {
        return {
          ...schedule,
          category: action.newCategory,
        };
      }
      return schedule;
    });

    return {
      ...state,
      aiSchedules: [...updatedSchedules],
    };
  }),
   on(SchedulesActions.createAiDesignationsCancelled, (state, action) => {
    const aiSchedulesFiltered = state.aiSchedules.filter((schedule) => schedule.drawingId !== action.drawingId);

    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (drawingId) => drawingId !== action.drawingId
    );

    return {
      ...state,
      aiSchedules: [...aiSchedulesFiltered],
      currentSchedule: null,
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
 
  on(
    SchedulesActions.createAiDesignationsSuccess, 
    SchedulesActions.createAiDesignationsFailed,
    (state, action) => {
      const foundSchedule = state.aiSchedules.find((schedule) => schedule.name === action.description);
      
      if (!foundSchedule) {
        return state;
      }

      const updatedSchedule = {
        ...foundSchedule,
        status: action.type === SchedulesActions.createAiDesignationsSuccess.type
          ? AIScheduleStatus.success
          : AIScheduleStatus.failure,
      };

      return {
        ...state,
        aiSchedulesCreated: [...state.aiSchedulesCreated, updatedSchedule],
        showAISchedulesPreviewPanel: false,
      };
    }
  ),
  on(SchedulesActions.deleteAllSchedules, (state) => {
    return {
      ...state,
      aiSchedules: [],
      aiSchedulesCreated: [],
      showAISchedulesPreviewPanel: false,
    };
  }),
);

export function reducer(state: SchedulesState | undefined, action: Action) {
  return schedulesReducer(state, action);
}
