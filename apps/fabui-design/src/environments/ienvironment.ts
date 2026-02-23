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
  corsaURI: string;
  /** URL of the fab-viewer-host iframe app for the 3D Viewer page. */
  fab3dViewerRemoteUrl?: string;
}
