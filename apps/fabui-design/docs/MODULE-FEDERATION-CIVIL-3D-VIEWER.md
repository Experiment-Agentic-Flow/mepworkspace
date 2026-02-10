# Module Federation: Civil 3D Viewer

This document describes the Civil 3D Viewer integration in Corsa (fabui-design) via Module Federation and how to run or roll back the feature.

## Overview

The **Civil 3D Viewer** is loaded as a Module Federation **remote** from the trimble-web-apps monorepo (civil-3d-viewer app). It runs on a separate port (or deployed URL) and is consumed by fabui-design when using the **MF build/serve** targets.

- **Default build/serve** (`nx serve fabui-design`, `nx build fabui-design`): Unchanged. No Module Federation. The "Civil 3D Viewer" menu item and route exist; navigating there will show the **fallback** view ("Civil 3D Viewer is unavailable" with a link to "Use 3D Viewer" at `/viewer-3d`).
- **MF build/serve** (`nx serve-mf fabui-design`, `nx build-mf fabui-design`): Uses Module Federation. The Civil 3D Viewer remote is loaded from the URL in `module-federation.manifest.json` (or from environment). If the remote is not running or fails to load, the same fallback view is shown.

The existing **3D Viewer** at `/viewer-3d` (tarball-based) is **never modified** and remains the primary viewer when the remote is unavailable.

## Local development (with Civil 3D Viewer remote)

1. **Run the civil-3d-viewer app** from the trimble-web-apps monorepo (e.g. on port 4201).
2. **Run fabui-design with MF**:  
   `npx nx run fabui-design:serve-mf`  
   (or `npx nx serve-mf fabui-design` if the target is exposed).
3. Open the "Civil 3D Viewer" item in the sidenav. The remote should load in the main content area.

The remote URL is read from `public/module-federation.manifest.json`. For local dev it is set to `http://localhost:4201`. For staging/production, DevOps can replace or generate this file at deploy time with the correct URL.

## Environment

- **civil3dViewerRemoteUrl** is defined in `src/environments/` (optional). Local/dev use `http://localhost:4201`; stg/prod can leave it undefined and rely on the manifest or deploy-time config.

## Revert checklist

To restore the repo to the state **before** the Module Federation / Civil 3D Viewer work (e.g. if MF causes issues):

### Files to delete (added for this feature)

- `apps/fabui-design/module-federation.config.ts`
- `apps/fabui-design/webpack.config.ts`
- `apps/fabui-design/webpack.prod.config.ts`
- `apps/fabui-design/public/module-federation.manifest.json`
- `apps/fabui-design/src/bootstrap.ts`
- `apps/fabui-design/src/main-mf.ts`
- `apps/fabui-design/src/remotes.d.ts`
- `apps/fabui-design/src/app/civil-3d-viewer-fallback/civil-3d-viewer-fallback.component.ts`
- `apps/fabui-design/docs/MODULE-FEDERATION-CIVIL-3D-VIEWER.md` (this file)

### Files to restore from base branch

Restore these from the branch you branched from (e.g. `develop` or `feature/FAB-design-wip-nobuild`):

```bash
git checkout <base-branch> -- \
  apps/fabui-design/project.json \
  apps/fabui-design/src/app/app.routes.ts \
  apps/fabui-design/src/app/app.component.html \
  apps/fabui-design/src/app/module-services/navigation-state.service.ts \
  apps/fabui-design/src/main.ts \
  apps/fabui-design/src/environments/ienvironment.ts \
  apps/fabui-design/src/environments/environment.ts \
  apps/fabui-design/src/environments/environment.dev.ts \
  apps/fabui-design/src/environments/environment.stg.ts \
  apps/fabui-design/src/environments/environment.prod.ts
```

If the generator also changed these, restore them if needed:

- `apps/fabui-design/tsconfig.app.json`
- `apps/fabui-design/nx.json`
- `package.json`

After reverting, remove the `civil-3d-viewer-fallback` directory if the component file was deleted:

```bash
rm -rf apps/fabui-design/src/app/civil-3d-viewer-fallback
```

## CI/CD and DevOps

For staging/production, the civil-3d-viewer app may be deployed separately. A CI/CD pipeline (e.g. for fab-3d-viewer or civil-3d-viewer) can be set up so the host’s manifest or environment points to the deployed remote URL.
