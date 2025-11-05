import { Action, createReducer, on } from '@ngrx/store';
import {
  loadSchedules,
  loadSchedulesSuccess,
  loadSchedulesFailure,
  selectSchedule,
  clearSelectedSchedule,
} from './schedules.actions';

export const SCHEDULES_FEATURE_KEY = 'schedules';

export interface SchedulesState {
  schedules: any[];
  selectedScheduleId: string | null;
  loading: boolean;
  error: any | null;
}

export interface SchedulesPartialState {
  readonly [SCHEDULES_FEATURE_KEY]: SchedulesState;
}

export const initialState: SchedulesState = {
  schedules: [],
  selectedScheduleId: null,
  loading: false,
  error: null,
};

const schedulesReducer = createReducer(
  initialState,
  on(loadSchedules, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(loadSchedulesSuccess, (state, { schedules }) => ({
    ...state,
    schedules,
    loading: false,
    error: null,
  })),
  on(loadSchedulesFailure, (state, { error }) => ({
    ...state,
    schedules: [],
    loading: false,
    error,
  })),
  on(selectSchedule, (state, { scheduleId }) => ({
    ...state,
    selectedScheduleId: scheduleId,
  })),
  on(clearSelectedSchedule, (state) => ({
    ...state,
    selectedScheduleId: null,
  }))
);

export function reducer(state: SchedulesState | undefined, action: Action) {
  return schedulesReducer(state, action);
}

export { schedulesReducer };