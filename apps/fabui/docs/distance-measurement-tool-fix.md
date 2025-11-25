# Distance Measurement Tool Fix

## Problem
The distance measurement tool was throwing the following error when used:
```
TypeError: Cannot read properties of undefined (reading 'inMillimeters')
```

This occurred when the measurement tool tried to format the distance value.

## Root Cause Analysis

### Investigation Process
1. Initially attempted to set `formattingSettings` on the `tc-fab-viewer-3d` element
2. Then tried applying settings directly to the `MeasurementsProvider`
3. Then set `viewer.settings.lengthUnit = 'custom'` and provided a `customLengthFormatter`
4. Error persisted because the `customLengthFormatter` was being passed an invalid `LengthUnit` value

### The Actual Problem
The issue was in our `defaultFormattingSettings` object in `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`:

**❌ Incorrect (our custom settings):**
```typescript
const defaultFormattingSettings = {
  unitSystem: 'imperial',
  lengthMeasurementUnit: 'ft', // WRONG: We set this to 'ft'
  lengthMeasurementFormatting: 'fractional',
  lengthMeasurementFractions: 4,
  lengthMeasurementDecimals: 2,
  // ... other settings
};
```

**Why this was wrong:**
- We had manually created our own defaults
- We set `lengthMeasurementUnit: 'ft'` when using `'fractional'` formatting
- When the `customLengthFormatter` tried to call `formatLength()` from `@fulcrum/lib`, it would pass this unit
- The problem is that **fractional formatting uses `formatLengthAsFractionalFeetAndInches()`**, which doesn't need a unit parameter
- But if the formatting was ever switched to `'decimal'` or if the settings were missing, it would try to use `formatLength()` with potentially invalid units

**The deeper issue:**
Looking at TCWeb's implementation in `/Users/pborgst/3Dviewer/trimble-web-apps/clients/apps/tcweb/web/src/ViewerWrapper.tsx`:
```typescript
private readonly onFormatSettingsChanged = (formatSettings: IFormattingSettings, showUnits: boolean): void => {
  if (formatSettings) {
    this.viewer.settings.lengthUnit = LengthUnit.custom;

    if (formatSettings.lengthMeasurementFormatting === "fractional") {
      this.viewer.settings.customLengthFormatter = (lengthInMeters: number): string =>
        formatLengthAsFractionalFeetAndInches(lengthInMeters * 1000, formatSettings.lengthMeasurementFractions);
    } else {
      this.viewer.settings.customLengthFormatter = (lengthInMeters: number): string =>
        formatLength(lengthInMeters * 1000, formatSettings.lengthMeasurementUnit, formatSettings.lengthMeasurementDecimals, showUnits);
    }
  }
};
```

TCWeb passes `formatSettings.lengthMeasurementUnit` directly to `formatLength()`. The actual defaults come from `@fulcrum/lib`.

Looking at `@fulcrum/lib`'s `getDefaultImperialFormatSettings()`:
```javascript
export function getDefaultImperialFormatSettings() {
  return {
    unitSystem: "imperial",
    lengthUnit: "in",
    lengthDecimals: 1,
    lengthMeasurementUnit: "in", // ✅ Correct: inches, not feet
    lengthMeasurementDecimals: 1,
    lengthFormatting: "decimal",
    lengthFractions: 4,
    lengthMeasurementFormatting: "decimal",
    lengthMeasurementFractions: 4,
    areaUnit: "ft2",
    areaDecimals: 2,
    volumeUnit: "yd3",
    volumeDecimals: 3,
    massUnit: "ton",
    massDecimals: 3,
    angleUnit: "deg",
    angleDecimals: 3,
    genericDecimals: 3,
  };
}
```

### Valid `LengthUnit` Values
From `@fulcrum/lib`'s `quantities.ts`:
```typescript
export declare type MetricLengthUnit = "mm" | "cm" | "m" | "km";
export declare type ImperialLengthUnit = "in" | "ft" | "yd" | "mi";
export declare type USSurveyFeetLengthUnit = "sIN" | "sFT" | "sYD" | "sMI";
export declare type LengthUnit = MetricLengthUnit | ImperialLengthUnit | USSurveyFeetLengthUnit;
```

**Valid units:** `'mm'`, `'cm'`, `'m'`, `'km'`, `'in'`, `'ft'`, `'yd'`, `'mi'`, `'sIN'`, `'sFT'`, `'sYD'`, `'sMI'`

**Invalid units:** `'feetinch'`, `'feet-inch'`, or any undefined value

### How the Error Occurred
In `@fulcrum/lib`'s `formatLength()` function:
```javascript
export function formatLength(millimeters, unit, decimals = 2, showUnits = true) {
  const value = LengthUnits[unit]; // ❌ If unit is invalid, value becomes undefined
  const measurement = roundToDecimals(millimeters / value.inMillimeters, decimals); // ❌ Tries to access value.inMillimeters -> ERROR
  return showUnits ? `${measurement} ${value.symbol}` : `${measurement}`;
}
```

## Solution

### Changes Made

1. **Import the proper defaults from `@fulcrum/lib`:**
```typescript
import {
  formatLength,
  formatLengthAsFractionalFeetAndInches,
  getDefaultImperialFormatSettings, // ✅ Added this import
} from '@fulcrum/lib';
```

2. **Use the actual library defaults instead of custom ones:**
```typescript
// Project settings - use props if provided, otherwise use defaults from @fulcrum/lib
// Must be signals (accessors) for use with SolidJS createEffect/on()
// Use the actual @fulcrum/lib imperial defaults to ensure consistency with TCWeb
const defaultFormattingSettings = getDefaultImperialFormatSettings(); // ✅ Use library defaults

const [formattingSettings, setFormattingSettings] = createSignal<any>(
  mergedProps.formattingSettings || defaultFormattingSettings
);
```

3. **Updated the fallback in the `customLengthFormatter`:**
```typescript
} else {
  // Ensure we have a valid length unit - default to 'in' (inches) as per @fulcrum/lib imperial defaults
  const lengthUnit = currentSettings.lengthMeasurementUnit || 'in'; // ✅ Changed from 'ft' to 'in'
  console.log('⚙️ Using length unit for decimal formatting:', lengthUnit);
  viewerInstance.settings.customLengthFormatter = (lengthInMeters: number): string =>
    formatLength(
      lengthInMeters * 1000,
      lengthUnit,
      currentSettings.lengthMeasurementDecimals || 1, // ✅ Imperial default is 1 decimal for inches
      true // showUnits
    );
}
```

### Why This Fix Works

1. **Consistency with TCWeb:** We now use the same default settings that TCWeb uses, which come from `@fulcrum/lib`
2. **Valid `LengthUnit` values:** The default `lengthMeasurementUnit` is now `'in'` (inches), which is a valid `LengthUnit` enum value
3. **Proper fallback:** If `lengthMeasurementUnit` is ever missing or undefined, we fallback to `'in'` instead of `'ft'`
4. **Correct decimal places:** Imperial inches use 1 decimal place by default (not 2)

### Files Modified

- `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`
  - Added `getDefaultImperialFormatSettings` import from `@fulcrum/lib`
  - Replaced custom `defaultFormattingSettings` object with `getDefaultImperialFormatSettings()` call
  - Updated fallback unit from `'ft'` to `'in'` in the `customLengthFormatter`
  - Updated fallback decimals from `2` to `1` for inches

### Build & Deploy

The `fab-3d-viewer` package was rebuilt and copied to FAB UI:
```bash
cd /Users/pborgst/3Dviewer/trimble-web-apps/clients
pnpm exec vite build --config libs/shared/fab-3d-viewer/vite.config.ts

cd /Users/pborgst/mepworkspace2/mepworkspace
rm -rf apps/fabui/src/assets/fab-3d-viewer/* apps/fabui/public/assets/fab-3d-viewer/*
cp -r /Users/pborgst/3Dviewer/trimble-web-apps/dist/libs/packages/trimble-fab-3d-viewer/* apps/fabui/src/assets/fab-3d-viewer/
cp -r /Users/pborgst/3Dviewer/trimble-web-apps/dist/libs/packages/trimble-fab-3d-viewer/* apps/fabui/public/assets/fab-3d-viewer/
```

## Testing

After applying this fix:
1. Hard refresh the browser (Cmd+Shift+R) to clear cached assets
2. Navigate to the 3D viewer page
3. Load a model
4. Click the distance measurement tool
5. Click two points to measure the distance
6. The distance should now display correctly in imperial units (inches with 1 decimal place by default)

**Expected result:** Distance measurements display as `"X.X in"` (e.g., "12.5 in") without any errors.

## Key Takeaways

1. **Always use library defaults when available** - Don't reinvent the wheel by creating custom default settings
2. **Check the source of truth** - In this case, `@fulcrum/lib` is the source of truth for formatting settings, just like TCWeb uses
3. **Validate input types** - The `LengthUnit` type has specific valid values; passing anything else causes runtime errors
4. **Read the library code** - Understanding how `formatLength()` works internally (`LengthUnits[unit]`) revealed why undefined units cause the `inMillimeters` error
5. **Match production implementations** - TCWeb's implementation was the gold standard to follow

## Related Files

- `@fulcrum/lib` package: `/Users/pborgst/3Dviewer/trimble-web-apps/clients/node_modules/.pnpm/@fulcrum+lib@3.0.17_node-fetch@2.6.7_encoding@0.1.13__react-dom@16.14.0_react@16.14.0__react@16.14.0/node_modules/@fulcrum/lib/`
  - `dist/src/quantities.d.ts` - TypeScript definitions
  - `dist/src/quantities.js` - Implementation with default settings
- TCWeb reference implementation: `/Users/pborgst/3Dviewer/trimble-web-apps/clients/apps/tcweb/web/src/ViewerWrapper.tsx`

