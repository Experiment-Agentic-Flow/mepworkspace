
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';
import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectState, initialState, reducer } from './fmsconnect.reducer';

describe('Fmsconnect Reducer', () => {
  describe('initial state', () => {
    it('should return the initial state when state is undefined', () => {
      const action = { type: '__UNKNOWN__' } as any;
      const state = reducer(undefined, action);
      expect(state).toEqual(initialState);
    });

    it('should leave state unchanged for an unknown action', () => {
      const existingState: FmsconnectState = { explorerConfig: { projectId: 'Existing' } };
      const action = { type: '__UNKNOWN__' } as any;
      const state = reducer(existingState, action);
      expect(state).toEqual(existingState);
    });
  });

  describe('setExplorerConfig', () => {
    it('should set explorerConfig', () => {
      const explorerConfigTest: ExplorerConfig = {
        projectId: 'Prj Test',
        folderId: 'unknown',
      };
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig: explorerConfigTest });
      const newState = reducer(initialState, action);

      expect(newState.explorerConfig).toEqual(explorerConfigTest);
    });

    it('should overwrite an existing explorerConfig', () => {
      const first: ExplorerConfig = { projectId: 'First', folderId: 'F1' };
      const second: ExplorerConfig = { projectId: 'Second', folderId: 'F2' };
      const stateWithFirst = reducer(initialState, FmsconnectActions.setExplorerConfig({ explorerConfig: first }));
      const stateWithSecond = reducer(stateWithFirst, FmsconnectActions.setExplorerConfig({ explorerConfig: second }));

      expect(stateWithSecond.explorerConfig).toEqual(second);
    });

    it('should not mutate the previous state', () => {
      const explorerConfig: ExplorerConfig = { projectId: 'Immutable Test' };
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig });
      const newState = reducer(initialState, action);

      expect(newState).not.toBe(initialState);
    });
  });
});

