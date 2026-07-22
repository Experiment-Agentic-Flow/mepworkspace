/**
 * Shared minimal error shape for user-facing error message extraction.
 *
 * NOTE: the tarball-era viewer surface types (ViewerInstanceLike,
 * TcFabViewerElement, camera/plugin shapes, ...) were removed with the
 * FAB-563 decommission — the federated viewer is driven exclusively through
 * the @hcworkspace/fabui/viewer3D/data-access contract.
 */
export interface ErrorLike {
  status?: number;
  message?: string;
}
