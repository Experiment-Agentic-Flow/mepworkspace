import { Action } from '@ngrx/store';
import * as SchedulesActions from './schedules.actions';
import { SchedulesState, initialState, reducer } from './schedules.reducer';

describe('Schedules Reducer', () => {
  describe('valid Schedules actions', () => {
    it('loadSchedulesSuccess should return the list of known Schedules', () => {
      const schedules = [{ id: '1', name: 'Schedule 1' }, { id: '2', name: 'Schedule 2' }];
      const action = SchedulesActions.loadSchedulesSuccess({ schedules });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.schedules).toEqual(schedules);
      expect(result.loading).toBe(false);
    });

    it('loadSchedules should set loading to true', () => {
      const action = SchedulesActions.loadSchedules();

      const result: SchedulesState = reducer(initialState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBe(null);
    });

    it('selectSchedule should set the selected schedule id', () => {
      const scheduleId = 'test-id';
      const action = SchedulesActions.selectSchedule({ scheduleId });

      const result: SchedulesState = reducer(initialState, action);

      expect(result.selectedScheduleId).toBe(scheduleId);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as Action;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});