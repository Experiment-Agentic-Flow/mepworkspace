import { initialState, typicalsReducer } from './typicals.reducer';
import * as TypicalsActions from './typicals.actions';

describe('Typicals Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = typicalsReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set isTypicalSuccessfullyCreated to false on createTypical action', () => {
    const action = TypicalsActions.createTypical({ request: true });
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyCreated).toBe(false);
  });

  it('should set isTypicalSuccessfullyCreated to true on createTypicalSuccess action', () => {
    const action = TypicalsActions.createTypicalSuccess({ response: true });
    const state = typicalsReducer(initialState, action);

    expect(state.isTypicalSuccessfullyCreated).toBe(true);
  });
});
