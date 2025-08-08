import { ASSEMBLIES_FEATURE_KEY, AssembliesPartialState, initialState } from '../assemblies.reducer';
import { aiDesignationsQuery } from './ai-designations.selectors';

describe('AiDesignations Selectors', () => {
  let storeState: AssembliesPartialState;

  beforeEach(() => {
    storeState = {
      assemblies: { ...initialState },
    };
  });
  
  describe('getAISchedules()', () => {
    it('should return the initial AI schedules array', () => {
      const expected = [];

      const result = aiDesignationsQuery.getAISchedules(storeState);

      expect(result).toEqual(expected);
    });

    it('should return the AI schedules array', () => {
      const expected = [{ id: '1', scheduleName: 'Schedule 1' }, { id: '2', scheduleName: 'Schedule 2' }];
      storeState[ASSEMBLIES_FEATURE_KEY].aiSchedules = <any>expected;
      
      const result = aiDesignationsQuery.getAISchedules(storeState);

      expect(result).toEqual(expected);
    });
  });

  describe('getShowAISchedulesPreviewPanel()', () => {
    it('should return the initial show AI schedules preview panel value', () => {
      const result = aiDesignationsQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeFalsy();
    });

    it('should return the show AI schedules preview panel value', () => {
      storeState[ASSEMBLIES_FEATURE_KEY].showAISchedulesPreviewPanel = true;
      
      const result = aiDesignationsQuery.getShowAISchedulesPreviewPanel(storeState);

      expect(result).toBeTruthy();
    });
  });

  describe('getAiSelectedDrawing()', () => {
    it('should return the show AI selected drawing value', () => {
      const expected = { id: 'drawing-123' };
      storeState[ASSEMBLIES_FEATURE_KEY].aiSelectedDrawing = <any>expected;

      const result = aiDesignationsQuery.getAiSelectedDrawing(storeState);

      expect(result).toEqual(expected);
    });
  });
});
