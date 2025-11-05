import { createAction, props } from '@ngrx/store';

export const loadSchedules = createAction(
  '[Schedules] Load Schedules'
);

export const loadSchedulesSuccess = createAction(
  '[Schedules] Load Schedules Success',
  props<{ schedules: any[] }>()
);

export const loadSchedulesFailure = createAction(
  '[Schedules] Load Schedules Failure',
  props<{ error: any }>()
);

export const selectSchedule = createAction(
  '[Schedules] Select Schedule',
  props<{ scheduleId: string }>()
);

export const clearSelectedSchedule = createAction(
  '[Schedules] Clear Selected Schedule'
);