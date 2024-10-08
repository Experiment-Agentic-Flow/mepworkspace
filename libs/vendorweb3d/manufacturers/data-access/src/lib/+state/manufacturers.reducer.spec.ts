import { initialState, reducer } from '@hcworkspace/vendorweb3d/manufacturers/data-access';
import { Action } from '@ngrx/store';

describe('Manufacturers Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(undefined, action);

    expect(result).toStrictEqual(initialState);
  });
});
