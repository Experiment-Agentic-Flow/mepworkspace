/** Trimble Connect linkage for fabui-design prototype projects (PROJ-001, PROJ-006). */
export type ProtoTcProjectEntry = { projectId: string; fileId?: string };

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
  /**
   * Trimble Connect project & file IDs for the prototype projects.
   * Omit to rely on staging defaults in mock/seed code fallbacks.
   */
  protoTcProjectMap?: Record<string, ProtoTcProjectEntry>;
  /** Development-only escape hatch to run locally without OAuth redirects. */
  localAuthBypass?: boolean;
  /**
   * When localAuthBypass is true there is no OAuth token and no real user name.
   * Set this to your own name so the office-mode navbar shows something meaningful.
   */
  mockUserName?: string;
}
