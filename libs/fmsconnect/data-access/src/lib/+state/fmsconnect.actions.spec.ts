import * as FmsconnectActions from './fmsconnect.actions';

describe('FmsConnect Actions', () => {
  it('should return Set Token Configuration action', () => {
    expect(FmsconnectActions.setTokenConfig({ tokenConfig: {accessToken: 'Dummy token'} }).type).toBe(
      '[Fmsconnect] Set Token Configuration'
    );
  });

  it('should return Set Explorer Configuration action', () => {
    expect(FmsconnectActions.setExplorerConfig({ explorerConfig: {projectId: 'Dummy Id'} }).type).toBe(
      '[Fmsconnect] Set Explorer Configuration'
    );
  });
});
