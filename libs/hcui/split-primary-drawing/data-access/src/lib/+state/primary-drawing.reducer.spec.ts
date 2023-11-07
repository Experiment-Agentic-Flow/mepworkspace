import * as primaryDrawingActions from './primary-drawing.actions';
import { initialState, primaryDrawingReducer } from './primary-drawing.reducer';

describe('PrimaryDrawingReducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = primaryDrawingReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set isDetached to true on primaryDrawingDetached action', () => {
    const action = primaryDrawingActions.primaryDrawingDetached();
    const state = primaryDrawingReducer(initialState, action);

    expect(state.isDetached).toBe(true);
  });

  it('should set isDetached to false on primaryDrawingCombined action', () => {
    const action = primaryDrawingActions.primaryDrawingCombined();
    const state = primaryDrawingReducer({ ...initialState, isDetached: true }, action);

    expect(state.isDetached).toBe(false);
  });
});
