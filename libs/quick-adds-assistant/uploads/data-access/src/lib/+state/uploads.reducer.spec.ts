import { initialState, reducer } from '@hcworkspace/quick-adds-assistant/uploads/data-access';
import { Action } from '@ngrx/store';

describe('Uploads Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(undefined, action);

    expect(result).toStrictEqual(initialState);
  });
});