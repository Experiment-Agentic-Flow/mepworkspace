import { contextReducer, ContextState } from './context.reducer';
import * as ContextActions from './context.actions';

describe('Context Reducer', () => {
  let initialState: ContextState;

  beforeEach(() => {
    initialState = {
      isSanitizedContentShown: false,
    };
  });
  describe('showSanitizedContent', () => {
    it('should set isSanitizedContentShown to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contextReducer(state, ContextActions.showSanitizedContent());
      expect(newState).toEqual({
        ...state,
        isSanitizedContentShown: true,
      });
    });
  });
});
