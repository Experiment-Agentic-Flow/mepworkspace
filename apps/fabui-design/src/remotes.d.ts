/**
 * Declare the civil-3d-viewer Module Federation remote for TypeScript.
 * The remote is loaded at runtime when using serve-mf / build-mf.
 */
declare module 'civil3dViewer/Routes' {
  export const remoteRoutes: import('@angular/router').Route[];
}
