import { Action, createReducer, on } from '@ngrx/store';
import * as SchedulesActions from './schedules.actions';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AISchedule, AIScheduleStatus } from '@hcworkspace/shared/estimating/schedules/model';
import { ScheduleInProgress } from '../models/schedule-in-progress.model';

export const SCHEDULES_FEATURE_KEY = 'schedules';

export interface SchedulesState {
  aiSchedulesPending: AISchedule[];
  aiSchedulesCreated: AISchedule[];
  showAISchedulesPreviewPanel: boolean;
  aiSelectedDrawing: Drawing;
  currentSchedule: AISchedule;
  aiSchedulesInProgress: ScheduleInProgress[]; //list of drawing ids that are in progress for AI Schedule generation
  loadedSchedules: AISchedule[];
  schedulesLoaded: boolean;
  loadingInProgress?: boolean;
}

export interface SchedulesPartialState {
  readonly [SCHEDULES_FEATURE_KEY]: SchedulesState;
}

export const initialState: SchedulesState = {
  aiSchedulesPending: [],
  aiSchedulesCreated: [],
  showAISchedulesPreviewPanel: false,
  aiSelectedDrawing: null, // Drawing selected for AI Schedules
  currentSchedule: null,
  aiSchedulesInProgress: [],
  loadedSchedules: [],
  schedulesLoaded: false,
  loadingInProgress: false,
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
    return {
      ...state,
      currentSchedule: { ...action.aiSchedule },
    };
  }),
  on(SchedulesActions.getAiDesignations, (state, action) => {
    return {
      ...state,
      aiSchedulesInProgress: [
        ...state.aiSchedulesInProgress,
        {
          drawingId: action.aiDesignationsRequest.drawingId,
          listCategories: action.aiDesignationsRequest.listCategories,
        },
      ],
    };
  }),
  on(SchedulesActions.loadSchedulesSuccess, (state, action) => {
    return {
      ...state,
      loadedSchedules: [...action.schedules],
      schedulesLoaded: true,
      loadingInProgress: false,
    };
  }),
  on(SchedulesActions.getAiDesignationsSuccess, (state, action) => {
    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (schedule) => schedule.drawingId !== action.drawingId
    );
    const currentSchedule = { ...state.currentSchedule, name: action.listName };

    return {
      ...state,
      aiSchedulesPending: [...state.aiSchedulesPending, currentSchedule],
      showAISchedulesPreviewPanel: true,
      currentSchedule: currentSchedule,
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(SchedulesActions.loadSchedules, (state) => {
    return {
      ...state,
      loadedSchedules: [],
      loadingInProgress: true,
      schedulesLoaded: false,
    };
  }),
  on(SchedulesActions.getAiDesignationsNoResultsFound, SchedulesActions.getAiDesignationsFailed, (state, action) => {
    const aiSchedulesFiltered = state.aiSchedulesPending.filter(
      (schedule) => schedule.drawingId !== action.aiSchedule.drawingId
    );

    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (schedule) => schedule.drawingId !== action.aiSchedule.drawingId
    );

    return {
      ...state,
      aiSchedulesPending: [...aiSchedulesFiltered],
      currentSchedule: null,
      showAISchedulesPreviewPanel: false,
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),
  on(SchedulesActions.aiDesignationKeyChanged, (state, action) => {
    const updatedSchedules = state.aiSchedulesPending.map((schedule) => {
      if (schedule.id === action.scheduleId) {
        return {
          ...schedule,
          designations: schedule.designations.map((designation) => {
            if (designation.id === action.designationId) {
              return {
                ...designation,
                key: action.newKey,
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
      aiSchedulesPending: [...updatedSchedules],
      currentSchedule: { ...currentSchedule },
    };
  }),
  on(SchedulesActions.aiDesignationDescriptionChanged, (state, action) => {
    const updatedSchedules = state.aiSchedulesPending.map((schedule) => {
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
      aiSchedulesPending: [...updatedSchedules],
      currentSchedule: { ...currentSchedule },
    };
  }),
  on(SchedulesActions.updateScheduleCategory, (state, action) => {
    const updatedSchedules = state.aiSchedulesPending.map((schedule) => {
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
      aiSchedulesPending: [...updatedSchedules],
    };
  }),
  on(SchedulesActions.createAiDesignationCancelled, (state, action) => {
    const aiSchedulesFiltered = state.aiSchedulesPending.filter((schedule) => schedule.id !== action.itemId);

    const schedulesInProgressFiltered = state.aiSchedulesInProgress?.filter(
      (schedule) => schedule.drawingId !== action.drawingId
    );

    return {
      ...state,
      aiSchedulesPending: [...aiSchedulesFiltered],
      currentSchedule: null,
      aiSchedulesInProgress: [...schedulesInProgressFiltered],
    };
  }),

  on(SchedulesActions.createAiDesignationsSuccess, SchedulesActions.createAiDesignationsFailed, (state, action) => {
    const foundSchedule = state.aiSchedulesPending.find((schedule) => schedule.name === action.description);

    if (!foundSchedule) {
      return state;
    }

    const updatedSchedule = {
      ...foundSchedule,
      status:
        action.type === SchedulesActions.createAiDesignationsSuccess.type
          ? AIScheduleStatus.success
          : AIScheduleStatus.failure,
    };

    const loadedSchedules =
      updatedSchedule.status === AIScheduleStatus.success
        ? [...state.loadedSchedules, updatedSchedule]
        : [...state.loadedSchedules];

    return {
      ...state,
      aiSchedulesCreated: [...state.aiSchedulesCreated, updatedSchedule],
      showAISchedulesPreviewPanel: false,
      loadedSchedules: loadedSchedules,
    };
  }),
  on(SchedulesActions.loadSchedulesFailed, (state) => {
    return {
      ...state,
      loadedSchedules: [],
      schedulesLoaded: false,
      loadingInProgress: false,
    };
  }),
  on(SchedulesActions.deleteAllSchedules, (state) => {
    return {
      ...state,
      aiSchedulesPending: [],
      aiSchedulesCreated: [],
      showAISchedulesPreviewPanel: false,
      loadedSchedules: [],
      schedulesLoaded: false,
      loadingInProgress: false,
    };
  }),
  on(SchedulesActions.createSchedulesComplete, (state) => {
    return {
      ...state,
      aiSchedulesPending: [],
      aiSchedulesCreated: [],
    };
  })
);

export function reducer(state: SchedulesState | undefined, action: Action) {
  return schedulesReducer(state, action);
}
