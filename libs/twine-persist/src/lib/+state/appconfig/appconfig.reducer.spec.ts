import { SetNavMenuExpand } from './appconfig.actions';
import { AppconfigState, Entity, appConfigInitialState, reducer } from './appconfig.reducer';

describe('Appconfig Reducer', () => {
  describe('valid Appconfig actions ', () => {
    it('should set isExpand', () => {
      const action = new SetNavMenuExpand(true);
      const result: AppconfigState = reducer(appConfigInitialState, action);

      expect(result.isExpand).toBe(true);
    });
  });

  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const result = reducer(undefined, action);

      expect(result).toBe(appConfigInitialState);
    });
  });
});
