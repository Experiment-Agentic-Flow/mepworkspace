# FAB 3D Viewer Toolbar Fix

## Issue
The main toolbar in the 3D viewer does not display unless a model is loaded. This is because the `tc-fab-viewer-3d` component only shows the toolbar when its internal state is `"loaded"`.

## Root Cause
In the source file `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`, line 4431:

```tsx
<Show when={mergedProps.showToolbar && loadingState() === 'loaded'}>
```

The toolbar is conditionally rendered based on BOTH:
1. `showToolbar` prop being `true`
2. `loadingState()` === `'loaded'` (requires a model to be loaded)

## Fix Applied
Changed line 4431 to remove the `loadingState()` check:

```tsx
// Before:
<Show when={mergedProps.showToolbar && loadingState() === 'loaded'}>

// After:
<Show when={mergedProps.showToolbar}>
```

Now the toolbar will always show when `showToolbar="true"` is set, regardless of whether a model is loaded.

## File Modified
- **Source:** `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`
- **Line:** 4431
- **Change:** Removed `&& loadingState() === 'loaded'` condition

## Rebuild Instructions

### Option 1: Manual Rebuild (if JSX config is fixed)
```bash
cd /Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer
npx vite build
```

Output will be in: `/Users/pborgst/3Dviewer/trimble-web-apps/clients/dist/libs/packages/trimble-fab-3d-viewer/`

Then copy to FAB UI:
```bash
cp -r /Users/pborgst/3Dviewer/trimble-web-apps/clients/dist/libs/packages/trimble-fab-3d-viewer/* \
   /Users/pborgst/mepworkspace2/mepworkspace/apps/fabui/src/assets/fab-3d-viewer/
```

### Option 2: Wait for Official Build
The change has been made to the source. When the trimble-web-apps team fixes their JSX configuration issues and rebuilds the package, the fix will be included.

### Option 3: Direct JavaScript Patch (Temporary)
If you need an immediate fix, the compiled JavaScript file that needs patching is:
- `apps/fabui/src/assets/fab-3d-viewer/index-DdnGE6gd.js`

Search for the line around 179808 that contains:
```javascript
return si(() => !!A.showToolbar)() && C() === "loaded";
```

And change it to:
```javascript
return si(() => !!A.showToolbar)();
```

**Warning:** This is a temporary patch and will be overwritten when the package is updated.

## Testing
After applying the fix:

1. Start the FAB UI dev server:
   ```bash
   cd /Users/pborgst/mepworkspace2/mepworkspace
   npx nx serve fabui
   ```

2. Navigate to the 3D Viewer page

3. **Expected Behavior:**
   - The main toolbar should appear immediately when the page loads
   - The toolbar should remain visible even when no models are loaded
   - Models can still be loaded via the Project Data panel
   - The toolbar should work correctly with loaded models

## Related Files
- FAB UI Component: `libs/fabui/learning/feature/src/lib/components/viewer-3d/viewer-3d.component.ts`
- FAB UI Template: `libs/fabui/learning/feature/src/lib/components/viewer-3d/viewer-3d.component.html`
- Compiled Asset: `apps/fabui/src/assets/fab-3d-viewer/index-DdnGE6gd.js`

## Status
✅ Source code fix applied
⏳ Waiting for rebuild (JSX configuration issue in trimble-web-apps)
🔄 Temporary workaround available (direct JS patch)

---

**Last Updated:** November 24, 2025
**Modified by:** AI Assistant
**Issue Reported by:** Peter

