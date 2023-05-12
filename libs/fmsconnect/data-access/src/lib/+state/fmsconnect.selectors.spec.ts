
import { ExplorerConfig, TokenConfig } from "@hcworkspace/fmsconnect/model";
import * as fromSelectors from "./fmsconnect.selectors";
import {  FmsconnectState } from "./fmsconnect.reducer";

describe('Fmsconnect Selectors', () => {
  let state: FmsconnectState = null;
  const tokenConfig: TokenConfig = {
    accessToken: 'Test Token', 
    refreshToken: 'none'
  };
  const explorerConfig: ExplorerConfig = {
    projectId: 'Test Prj',
    folderId: 'unknown'
  };    
  beforeEach(() => {
    state = {
      tokenConfig: tokenConfig,
      explorerConfig: explorerConfig
    }
  });
  it('should define selectFmsconnectState',()=> {
    const result = fromSelectors.selectFmsconnectState.projector(state);
    expect(result).toBeDefined();
    expect(result).toEqual(state);
  });
  describe('getTokenConfig Selectors', () => {
    it('getTokenConfig() should get the current TokenConfig', () => {
      const result = fromSelectors.fmsconnectQuery.getTokenConfig.projector(state);
      expect(result).toEqual(tokenConfig);
      });
  });
  describe('getExplorerConfig Selectors', () => {
    it('getExplorerConfig() should get the current ExplorerConfig', () => {
      const result = fromSelectors.fmsconnectQuery.getExplorerConfig.projector(state);
      expect(result).toEqual(explorerConfig);
    })
  })
});

