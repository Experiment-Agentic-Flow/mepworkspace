
import { ExplorerConfig } from "@hcworkspace/fmsconnect/model";
import * as fromSelectors from "./fmsconnect.selectors";
import { FmsconnectState, FMSCONNECT_FEATURE_KEY } from "./fmsconnect.reducer";

describe('Fmsconnect Selectors', () => {
  const explorerConfig: ExplorerConfig = {
    projectId: 'Test Prj',
    folderId: 'unknown',
  };

  const populatedState: FmsconnectState = { explorerConfig };
  const emptyState: FmsconnectState = { explorerConfig: undefined };

  describe('getExplorerConfig', () => {
    it('should return the explorerConfig when set', () => {
      const result = fromSelectors.fmsconnectQuery.getExplorerConfig.projector(populatedState);
      expect(result).toEqual(explorerConfig);
    });

    it('should return undefined when explorerConfig is not set', () => {
      const result = fromSelectors.fmsconnectQuery.getExplorerConfig.projector(emptyState);
      expect(result).toBeUndefined();
    });

    it('should return only the projectId when folderId is absent', () => {
      const state: FmsconnectState = { explorerConfig: { projectId: 'No-Folder' } };
      const result = fromSelectors.fmsconnectQuery.getExplorerConfig.projector(state);
      expect(result).toEqual({ projectId: 'No-Folder' });
    });
  });
});

