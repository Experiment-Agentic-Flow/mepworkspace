import * as FmsconnectActions from './fmsconnect.actions';
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';

describe('FmsConnect Actions', () => {
  describe('setExplorerConfig', () => {
    it('should have the correct type', () => {
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig: { projectId: 'Dummy Id' } });
      expect(action.type).toBe('[Fmsconnect] Set Explorer Configuration');
    });

    it('should carry the explorerConfig payload', () => {
      const explorerConfig: ExplorerConfig = { projectId: 'Proj-42', folderId: 'Folder-7' };
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig });
      expect(action.explorerConfig).toEqual(explorerConfig);
    });

    it('should work without an optional folderId', () => {
      const explorerConfig: ExplorerConfig = { projectId: 'Proj-NoFolder' };
      const action = FmsconnectActions.setExplorerConfig({ explorerConfig });
      expect(action.explorerConfig.projectId).toBe('Proj-NoFolder');
      expect(action.explorerConfig.folderId).toBeUndefined();
    });
  });
});
