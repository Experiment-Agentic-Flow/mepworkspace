import { SCHEDULES_FEATURE_KEY, SchedulesPartialState, initialState } from './schedules.reducer';
import { schedulesQuery } from './schedules.selectors';

describe('AiDesignations Selectors', () => {
  let storeState: SchedulesPartialState;

  beforeEach(() => {
    storeState = {
      schedules: { ...initialState },
    };
  });

  describe('getAiSchedules()', () => {
    it('should return the initial AI schedules array', () => {
      const expected = [];

      const result = schedulesQuery.getAiSchedules(storeState);

      expect(result).toEqual(expected);
    });

    it('should return the AI schedules array', () => {
      const expected = [
        { id: '1', scheduleName: 'Schedule 1' },
        { id: '2', scheduleName: 'Schedule 2' },
      ];
      storeState[SCHEDULES_FEATURE_KEY].aiSchedules = <any>expected;

      const result = schedulesQuery.getAiSchedules(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('getAiSchedulesCreated()', () => {
    it('should return the initial AI schedules array', () => {
      const expected = [];

      const result = schedulesQuery.getAiSchedulesCreated(storeState);
      expect(result).toEqual(expected);
    });

    it('should return the AI schedules created array', () => {
      const expected = [
        { id: '1', scheduleName: 'Schedule 1' },
        { id: '2', scheduleName: 'Schedule 2' },
      ];
      storeState[SCHEDULES_FEATURE_KEY].aiSchedulesCreated = <any>expected;

      const result = schedulesQuery.getAiSchedulesCreated(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('getAiSchedulesInProgress ()', () => {
    it('should return the drawings ids in progress', () => {
      const expected = ['test_1234', 'test_5678'];
      storeState[SCHEDULES_FEATURE_KEY].aiSchedulesInProgress = <any>expected;

      const result = schedulesQuery.getAiSchedulesInProgress(storeState);

      expect(result).toEqual(expected);
    });
  });

   describe('getForceUniqueScheduleNames ()', () => {
    it('should return the value for getForceUniqueScheduleNames', () => {
      storeState[SCHEDULES_FEATURE_KEY].forceUniqueScheduleNames = true;

      const result = schedulesQuery.getForceUniqueScheduleNames(storeState);

      expect(result).toEqual(true);
    });
  });

  describe('getShowAISchedulesPreviewPanel()', () => {
    it('should return the initial show AI schedules preview panel value', () => {
      const result = schedulesQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeFalsy();
    });

    it('should return the show AI schedules preview panel value', () => {
      storeState[SCHEDULES_FEATURE_KEY].showAISchedulesPreviewPanel = true;

      const result = schedulesQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getAiSelectedDrawing()', () => {
    it('should return the show AI selected drawing value', () => {
      const expected = { id: 'drawing-123' };
      storeState[SCHEDULES_FEATURE_KEY].aiSelectedDrawing = <any>expected;

      const result = schedulesQuery.getAiSelectedDrawing(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('getCurrentSchedule()', () => {
    it('should return the current schedule value', () => {
      const expected = { id: 'current-schedule' };
      storeState[SCHEDULES_FEATURE_KEY].currentSchedule = <any>expected;

      const result = schedulesQuery.getCurrentSchedule(storeState);

      expect(result).toEqual(expected);
    });
  });
});
