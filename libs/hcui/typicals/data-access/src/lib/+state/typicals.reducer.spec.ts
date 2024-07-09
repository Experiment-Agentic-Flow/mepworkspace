import { reducer, initialState } from './typicals.reducer';
import * as TypicalsActions from './typicals.actions';

describe('Typicals Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as any;
    const state = reducer(undefined, action);

    expect(state).toBe(initialState);
  });

  it('should set createTypical to true on typicalCreateSuccess action', () => {
    const action = TypicalsActions.typicalCreateSuccess({ response: true });
    const state = reducer(initialState, action);

    expect(state.createTypical).toBe(true);
  });
});
