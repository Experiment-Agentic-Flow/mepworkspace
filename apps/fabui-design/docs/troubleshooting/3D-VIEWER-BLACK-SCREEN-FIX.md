# 3D Viewer Black Screen Issue - Troubleshooting Guide

## Root Cause

The black screen was caused by **missing `@technology/web3d` packages** in the MEP workspace due to an **expired npm authentication token**. The viewer was initializing but couldn't render because the core Web3D rendering engine wasn't available.

## Solution Steps

### 1. Fixed NPM Authentication (One-time setup)

Updated `~/.npmrc` with the new authentication token:

```bash
# Updated all registry entries to use _authToken format
_authToken=cmVmdGtuOjAxOjE3OTk0MTY5ODY6dExQa0plYVVpc292ZFlqbE5ZV2JZRU1QUmNB
```

Then ran:

```bash
cd /Users/pborgst/mepworkspace2/mepworkspace
npm install --legacy-peer-deps
```

This installed the missing `@technology/web3d@4.2.6119` and all its plugins.

### 2. Rebuilt the fab-3d-viewer Package (For each branch)

The key issue was that the tarball wasn't being built from the **dist folder** where the compiled files live.

**Correct build process:**

```bash
# 1. Navigate to the fab-3d-viewer source
cd /Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer

# 2. Build with Vite (creates self-contained bundle)
npx vite build

# 3. Navigate to the DIST folder (not source!)
cd /Users/pborgst/3Dviewer/trimble-web-apps/dist/libs/packages/trimble-fab-3d-viewer

# 4. Create tarball from dist folder
npm pack

# This creates: trimble-fab-3d-viewer-0.0.1.tgz (6.8MB)
```

### 3. Install the Tarball in MEP Workspace

```bash
cd /Users/pborgst/mepworkspace2/mepworkspace

# Remove old package
rm -rf node_modules/@trimble/fab-3d-viewer

# Extract and install new tarball
tar -xzf /Users/pborgst/3Dviewer/trimble-web-apps/dist/libs/packages/trimble-fab-3d-viewer/trimble-fab-3d-viewer-0.0.1.tgz

# Move to node_modules
mv package node_modules/@trimble/fab-3d-viewer

# Restart dev server
pkill -f "nx serve fabui"
npx nx serve fabui
```

## Key Differences from Before

### ❌ Wrong (what we were doing):

- Running `npm pack` from the **source folder** → created 308KB tarball with only source files
- Missing the compiled 9.5MB `.cjs` and 11MB `.js` bundled files

### ✅ Correct:

- Running `npm pack` from the **dist folder** → creates 6.8MB tarball with compiled bundles
- Includes `index-CIStBSvP.cjs` (9.5MB) and `index-CUeChPB4.js` (11MB) with all dependencies bundled

## For Other Branches

You only need to repeat **steps 2 and 3** for other branches (assuming npm auth is already fixed):

1. Checkout the branch in the trimble-web-apps repo
2. Build the viewer: `cd clients/libs/shared/fab-3d-viewer && npx vite build`
3. Pack from dist: `cd ../../../../dist/libs/packages/trimble-fab-3d-viewer && npm pack`
4. Install in MEP workspace using the commands in step 3 above

The npm authentication fix (step 1) was a one-time setup and should work for all branches now.

## Verification

After completing these steps, the 3D viewer should:

- Display with the correct background color (`#f9fafb`)
- Show the toolbar correctly
- Render 3D models without a black screen

Test at: `http://localhost:4200/sandbox/viewer-3d`

## Related Files

- **Vite Config**: `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/vite.config.ts`
  - Configured for self-contained build (bundles all dependencies)
- **NPM Config**: `~/.npmrc`
  - Contains authentication tokens for private registries
- **Viewer Component**: `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/`
  - Angular component that hosts the `<tc-fab-viewer-3d>` web component

## Troubleshooting

### If the viewer is still black:

1. Check browser console for errors
2. Verify `@technology/web3d` packages are installed: `npm list @technology/web3d`
3. Verify the tarball size is ~6.8MB (not 308KB)
4. Check that `node_modules/@trimble/fab-3d-viewer/index-CIStBSvP.cjs` exists and is ~9.5MB

### If npm install fails with E404:

- Check that npm token is valid and not expired
- Verify `~/.npmrc` has correct `_authToken` entries for all registries
- Try: `npm install --legacy-peer-deps`

### If build fails:

- Ensure you're in the correct directory: `clients/libs/shared/fab-3d-viewer`
- Check that `vite.config.ts` has `external: []` (bundles everything)
- Clear node_modules and reinstall if needed

---

**Last Updated**: January 8, 2026  
**Branch**: feature/FAB-139-nobuild
