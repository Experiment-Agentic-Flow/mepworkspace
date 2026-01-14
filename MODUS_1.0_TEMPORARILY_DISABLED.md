# Modus 1.0 Temporarily Disabled for Testing

## Status
Modus 1.0 package has been temporarily removed from `package.json` to test if it's causing IDE errors.

## Removed Package
```json
"@trimble-oss/modus-web-components": "0.20.0"
```

## How to Revert

To restore Modus 1.0:

1. Open `package.json`
2. Find the line after `"@trimble-oss/modus-icons": "1.7.0",`
3. Add back:
   ```json
   "@trimble-oss/modus-web-components": "0.20.0",
   ```
4. Run: `npm install --legacy-peer-deps`
5. Restart TypeScript server in your IDE

## Reason
Testing if Modus 1.0 package is causing NG2012 IDE error in `bom-panel.component.ts` line 26.

## Testing Steps

1. **Restart TypeScript Server in your IDE:**
   - Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
   - Type: `TypeScript: Restart TS Server`
   - Press Enter

2. **Check if NG2012 error disappears:**
   - Open `libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/components/bom-panel/bom-panel.component.ts`
   - Check line 26 - the error should be gone if Modus 1.0 was the cause

3. **Verify build still works:**
   - Build already verified: `npx nx build fabui-design` ✅

## Results
- ✅ Package removed from `package.json`
- ✅ Package removed from `node_modules`
- ✅ Build succeeds without Modus 1.0

## Date
2026-01-14
