import { initialState, typicalsReducer } from './typicals.reducer';
import * as TypicalsActions from './typicals.actions';

describe('Typicals Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = typicalsReducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set createTypical to true on typicalCreateSuccess action', () => {
    const action = TypicalsActions.typicalCreateSuccess({ response: true });
    const state = typicalsReducer(initialState, action);

    expect(state.createTypical).toBe(true);
  });
});
