import * as primaryDrawingActions from './split-primary-drawing.actions';
import { initialState, primaryDrawingReducer } from './split-primary-drawing.reducer';

describe('PrimaryDrawingReducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = primaryDrawingReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set isDetached to true on primaryDrawingDetached action', () => {
    const action = primaryDrawingActions.splitPrimaryDrawing();
    const state = primaryDrawingReducer(initialState, action);

    expect(state.isDetached).toBe(true);
  });

  it('should set isDetached to false on primaryDrawingCombined action', () => {
    const action = primaryDrawingActions.combinePrimaryDrawing();
    const state = primaryDrawingReducer({ ...initialState, isDetached: true }, action);

    expect(state.isDetached).toBe(false);
  });
});
