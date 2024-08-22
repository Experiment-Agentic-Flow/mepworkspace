import { initialState, reducer } from "@hcworkspace/vendorweb3d/homepage/data-access";
import { Action } from "@ngrx/store";

describe('HomePage Reducer', () => {

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(undefined, action);

    expect(result).toStrictEqual(initialState);
  });
});