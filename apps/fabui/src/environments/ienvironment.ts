export interface IEnvironment {
  production: boolean;
  tpaasUrl: string;
  redirectUrl: string;
  clientIdQ: string;
  consumerKey: string;
  productId: string;
  logoutUrl: string;
  type: string;
  region: string;
  featureFlagURI: string;
  connectURI: string;
  connectLicensesURI: string;
  fab3dRemoteEntry: string;
  /** Trimble Agentic Studio agent ID for the Corsa AI assistant. */
  agenticPlatformAgentId: string;
  /** Trimble Agentic Platform environment key used for the Chat UI iframe URL. */
  agenticPlatformEnvironment: 'development' | 'stage' | 'prod';
  /** Enables local UI tools registration for the AI assistant. */
  agenticPlatformEnableLocalUiTools: boolean;
}
