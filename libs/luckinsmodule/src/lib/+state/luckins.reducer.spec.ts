import { luckinsReducer, initialState } from './luckins.reducer';

describe('Luckins Reducer', () => {
  describe('an unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = luckinsReducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
