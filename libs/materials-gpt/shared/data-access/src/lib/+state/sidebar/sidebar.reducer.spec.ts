import { sidebarReducer, initialState } from './sidebar.reducer';
import { Action } from '@ngrx/store';
import * as SidebarActions from './sidebar.actions';

describe('Sidebar Reducer', () => {
  it('should return the initial state', () => {
    const action = {} as Action;
    const result = sidebarReducer({ toggleSidebar: false }, action);

    expect(result).toStrictEqual(initialState);
  });

  describe('Update Sidebar State', () => {
    it('should update the state with the restored state', () => {
      const restoredState = { toggleSidebar: false};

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

    describe('Toggle Sidebar', () => {
    it('should update the state with the new toggleSidebar value', () => {
      const action = SidebarActions.toggleSidebar({ toggleSidebar: false });

      const newState = sidebarReducer(initialState, action);
      expect(newState.toggleSidebar).toEqual(false);
    });

    it('should handle toggleSidebar being set to its initial value', () => {
      const action = SidebarActions.toggleSidebar({ toggleSidebar: true });

      const newState = sidebarReducer(initialState, action);
      expect(newState.toggleSidebar).toEqual(true);
    });

    it('should clear toggleSidebar when reset action was called', () => {
      const action = SidebarActions.resetToggleSidebar();

      const originalState = { ...initialState, toggleSidebar: false };
      const result = sidebarReducer(originalState, action);

      expect(result.toggleSidebar).toEqual(initialState.toggleSidebar);
    });
  });
});
