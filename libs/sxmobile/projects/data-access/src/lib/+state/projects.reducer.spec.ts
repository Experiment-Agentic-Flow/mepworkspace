import { initialState, reducer } from "@hcworkspace/sxmobile/projects/data-access";
import { Action } from "@ngrx/store";

describe('Projects Reducer', () => {

  it('should return the initial state', () => {
    const action = {} as Action;
    const result = reducer(undefined, action);

    expect(result).toStrictEqual(initialState);
  });
});
