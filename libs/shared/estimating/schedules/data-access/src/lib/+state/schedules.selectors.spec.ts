import { SchedulesState } from './schedules.reducer';
import * as SchedulesSelectors from './schedules.selectors';

describe('Schedules Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getSchedulesId = (it: any) => it.id;
  const createSchedulesEntity = (id: string, name = '') => ({
    id,
    name: name || `name-${id}`,
  });

  let state: SchedulesState;

  beforeEach(() => {
    state = {
      schedules: [
        createSchedulesEntity('PRODUCT-AAA'),
        createSchedulesEntity('PRODUCT-BBB'),
        createSchedulesEntity('PRODUCT-CCC'),
      ],
      selectedScheduleId: 'PRODUCT-BBB',
      loading: false,
      error: ERROR_MSG,
    };
  });

  describe('Schedules Selectors', () => {
    it('getSchedules() should return the list of Schedules', () => {
      const results = SchedulesSelectors.getSchedules.projector(state);

      expect(results.length).toBe(3);
    });

    it('getSelectedScheduleId() should return the selected Entity', () => {
      const result = SchedulesSelectors.getSelectedScheduleId.projector(state);

      expect(result).toBe('PRODUCT-BBB');
    });

    it('getSchedulesLoading() should return the current "loading" status', () => {
      const result = SchedulesSelectors.getSchedulesLoading.projector(state);

      expect(result).toBe(false);
    });

    it('getSchedulesError() should return the current "error" state', () => {
      const result = SchedulesSelectors.getSchedulesError.projector(state);

      expect(result).toBe(ERROR_MSG);
    });
  });
});