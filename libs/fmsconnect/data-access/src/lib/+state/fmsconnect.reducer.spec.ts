
import { ExplorerConfig, TokenConfig } from '@hcworkspace/fmsconnect/model';
import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectState, reducer } from './fmsconnect.reducer';

describe('Fmsconnect Reducer', () => {
  describe('set Configs ', () => {
    it('Should set tokenConfig', () => {
      const initialState: FmsconnectState = {
        tokenConfig: undefined,
        explorerConfig: undefined,
      };

      const tokenConfigTest: TokenConfig = {
        accessToken: 'test Token',
        refreshToken: 'none'
      }
      // Act
      const action = FmsconnectActions.setTokenConfig({ tokenConfig: tokenConfigTest });
      const newState = reducer(initialState as any, action);

      // Assert
      expect(newState.tokenConfig).toEqual(tokenConfigTest);
    });

    it('Should set explorerConfig', () => {
      const initialState: FmsconnectState = {
        tokenConfig: undefined,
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

