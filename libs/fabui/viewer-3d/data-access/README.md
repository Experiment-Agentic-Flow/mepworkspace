# fabui-viewer-3d-data-access

Host-side integration layer for the module-federation `fab-3d-viewer` remote
(built from the `trimble-web-apps/clients` repo): the shared control contract
(`fab-3d-viewer-contract.ts`, duplicated with the remote — keep both copies in
sync), the `Viewer3DService` element bridge, the NgRx command/notification
slice, the MF remote loader, and Trimble Connect file/conversion helpers.

## Consumers

Consumed by BOTH `fabui` and `fabui-design` (import path
`@hcworkspace/fabui/viewer3D/data-access`).

**Dependency direction is ONE-WAY: `fabui-design` → `fabui`.** Nothing under
`libs/fabui/**` may import from `libs/fabui-design/**` — the workspace lint
boundaries do not currently enforce this, so it is a convention: breaking it
creates a domain cycle.

Notes for consumers:

- Each app provides its own `Viewer3DDataAccessConfig` value (environment-driven
  `remoteEntry` + `corsaApiUrl`).
- `FabuiViewer3DDataAccessModule` registers a fabui-specific HTTP interceptor
  (`PartSearchGetToPostInterceptor`) app-wide. `fabui-design` deliberately
  registers the store slice + effects directly instead of importing the module.
- Commands dispatched while `Viewer3DFacade.ready$` is false are dropped by
  design; gate on `ready$`.
