
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';
import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectState, reducer } from './fmsconnect.reducer';

describe('Fmsconnect Reducer', () => {
  describe('set Configs ', () => {
    it('Should set explorerConfig', () => {
      const initialState: FmsconnectState = {
        explorerConfig: undefined,
      };

      const explorerConfigTest: ExplorerConfig = {
        projectId: 'Prj Test',
        folderId: 'unknown'
      }
      // Act
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig: explorerConfigTest });
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.explorerConfig).toEqual(explorerConfigTest);
    });
  });
});

