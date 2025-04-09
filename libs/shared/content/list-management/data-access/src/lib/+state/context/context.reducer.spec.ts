import { contextReducer, ContextState } from './context.reducer';
import * as ContextActions from './context.actions';

describe('Context Reducer', () => {
  let initialState: ContextState;

  beforeEach(() => {
    initialState = {
      isSanitizedContentShown: false,
      showOrderedContent: false,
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

  describe('showOrderedContent', () => {
    it('should set showOrderedContent to true', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contextReducer(state, ContextActions.showOrderedContent());
      expect(newState).toEqual({
        ...state,
        showOrderedContent: true,
      });
    });
  });

  describe('clearSanitizedView', () => {
    it('should set isSanitizedContentShown to false', () => {
      const state = Object.freeze({ ...initialState });

      const newState = contextReducer(state, ContextActions.clearSanitizedView());
      expect(newState).toEqual({
        ...state,
        isSanitizedContentShown: false,
        showOrderedContent: false,
      });
    });
  });
});
