import { sidebarReducer, initialState } from './sidebar.reducer';
import { Action } from '@ngrx/store';
import * as SidebarActions from './sidebar.actions';

describe('Sidebar Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = sidebarReducer({}, action);

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Sidebar State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = {};

      const action = SidebarActions.updateSidebarState({ restoredState });
      const currentState = {
        ...initialState,
      };

      const newState = sidebarReducer(currentState, action);

      expect(newState).toEqual({
        ...currentState,
        ...restoredState,
      });
    });
  });

  describe('resetState', () => {
    it('should reset current state to initial', () => {
      const expectedResult = { ...initialState };
      const action = SidebarActions.resetState();
      const result = sidebarReducer(initialState, action);

      expect(result).toEqual(expectedResult);
    });
  });
});
