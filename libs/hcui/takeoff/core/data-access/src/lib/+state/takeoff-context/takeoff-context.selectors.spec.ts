import { TakeoffContextState } from './takeoff-context.reducer';
import * as TakeoffContextSelectors from './takeoff-context.selectors';

describe('TakeoffContext Selectors', () => {
  const contextState: TakeoffContextState = {
    isTwoStageCommit: true,
    isLinkedMeasureCommitted: true,
  };

  describe('getTakeoffContext', () => {
    it('should return the context state', () => {
      const result = TakeoffContextSelectors.getTakeoffContext.projector({ context: contextState });

      expect(result).toEqual(contextState);
    });
  });

  describe('getIsLinkedMeasureCommitted', () => {
    it('should return true when linked measure is committed', () => {
      const result = TakeoffContextSelectors.getIsLinkedMeasureCommitted.projector(contextState);

      expect(result).toBe(true);
    });

    it('should return false when linked measure is not committed', () => {
      const result = TakeoffContextSelectors.getIsLinkedMeasureCommitted.projector({
        ...contextState,
        isLinkedMeasureCommitted: false,
      });

      expect(result).toBe(false);
    });
  });

  describe('getIsTwoStageCommit', () => {
    it('should return true when two stage commit is enabled', () => {
      const result = TakeoffContextSelectors.getIsTwoStageCommit.projector(contextState);

      expect(result).toBe(true);
    });

    it('should return false when two stage commit is disabled', () => {
      const result = TakeoffContextSelectors.getIsTwoStageCommit.projector({
        ...contextState,
        isTwoStageCommit: false,
      });

      expect(result).toBe(false);
    });
  });
});
