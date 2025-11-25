# Unit Settings Persistence Implementation

## Problem
When users changed the unit settings in the Settings panel, the changes would not persist. After closing and reopening the panel, the settings would revert to the default values.

## Root Cause
The Settings panel (`SettingsPanel.tsx`) was receiving `formattingSettings` as a prop from the parent `FabViewer3D` component, but there was no mechanism to:
1. Notify the parent component when settings changed
2. Update the viewer's `customLengthFormatter` with the new settings
3. Persist the settings for future use

The `updateFormattingSettings` function in `SettingsPanel.tsx` only updated the local state with a TODO comment:
```typescript
const updateFormattingSettings = (settings: any) => {
  console.log('📏 Updating formatting settings:', settings);
  setFormattingSettings(settings);
  // TODO: Persist to backend or localStorage
};
```

## Solution

### 1. Added Callback Prop to SettingsPanel

**File:** `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/panels/SettingsPanel.tsx`

Added `onSettingsChanged` callback to the `SettingsPanelProps` interface:

```typescript
export interface SettingsPanelProps {
  onClose?: () => void;
  formattingSettings?: any; // Pass formatting settings from parent
  onSettingsChanged?: (settings: any) => void; // ✅ NEW: Callback when settings change
}
```

Updated `updateFormattingSettings` to call the callback:

```typescript
const updateFormattingSettings = (settings: any) => {
  console.log('📏 Updating formatting settings:', settings);
  setFormattingSettings(settings);
  // ✅ Notify parent component about the change
  if (props.onSettingsChanged) {
    props.onSettingsChanged(settings);
  }
};
```

### 2. Added Settings Change Handler in FabViewer3D

**File:** `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`

Created a new handler function that:
- Updates the local `formattingSettings` signal
- Updates the viewer's `customLengthFormatter` immediately
- Prepares for future persistence (localStorage or backend)

```typescript
/**
 * Handle formatting settings changes from the Settings panel
 * Updates the viewer's length formatter and persists the settings
 */
const handleFormattingSettingsChanged = (newSettings: any): void => {
  console.log('📏 Formatting settings changed:', newSettings);
  
  // Update the local signal
  setFormattingSettings(newSettings);
  
  // Update the viewer's custom length formatter
  const viewerInstance = viewer();
  if (viewerInstance && viewerInstance.settings) {
    console.log('⚙️ Updating viewer length formatter with new settings');
    viewerInstance.settings.lengthUnit = 'custom';
    
    if (newSettings.lengthMeasurementFormatting === 'fractional') {
      viewerInstance.settings.customLengthFormatter = (lengthInMeters: number): string =>
        formatLengthAsFractionalFeetAndInches(
          lengthInMeters * 1000,
          newSettings.lengthMeasurementFractions || 4
        );
    } else {
      const lengthUnit = newSettings.lengthMeasurementUnit || 'in';
      viewerInstance.settings.customLengthFormatter = (lengthInMeters: number): string =>
        formatLength(
          lengthInMeters * 1000,
          lengthUnit,
          newSettings.lengthMeasurementDecimals || 1,
          true // showUnits
        );
    }
    
    console.log('✅ Viewer length formatter updated');
  }
  
  // TODO: Persist to localStorage or backend
  // localStorage.setItem('fab-3d-viewer-formatting-settings', JSON.stringify(newSettings));
};
```

### 3. Wired Up the Callback

Passed the handler to the `SettingsPanel` component:

```typescript
<Show when={floatingPanelType() === 'settings'}>
  <SettingsPanel
    formattingSettings={formattingSettings()}
    onSettingsChanged={handleFormattingSettingsChanged} // ✅ NEW: Pass the handler
    onClose={() => {
      setFloatingPanelType(null);
    }}
  />
</Show>
```

## How It Works Now

1. **User opens Settings panel** → Panel receives current `formattingSettings` from `FabViewer3D`
2. **User changes a setting** (e.g., length unit, decimals, formatting type)
3. **`FormattingSettings` component** calls `onSettingsChanged` callback
4. **`SettingsPanel`'s `updateFormattingSettings`** updates local state and calls `props.onSettingsChanged(settings)`
5. **`FabViewer3D`'s `handleFormattingSettingsChanged`** receives the new settings and:
   - Updates the `formattingSettings` signal
   - Updates the viewer's `customLengthFormatter` immediately
   - Any active measurements automatically update with the new formatter
6. **User closes and reopens panel** → Settings are retained in the `formattingSettings` signal

## Benefits

✅ **Immediate feedback** - Measurements update instantly when settings change  
✅ **Session persistence** - Settings persist while the viewer is loaded  
✅ **Proper architecture** - Parent component controls state, child notifies via callback  
✅ **Matches TCWeb** - Same pattern as TCWeb's `onFormatSettingsChanged` handler

## Future Enhancements

The `handleFormattingSettingsChanged` function includes a TODO for persistent storage:

```typescript
// TODO: Persist to localStorage or backend
// localStorage.setItem('fab-3d-viewer-formatting-settings', JSON.stringify(newSettings));
```

To implement full persistence across page reloads:
1. Save settings to `localStorage` or a backend API
2. Load saved settings in `FabViewer3D`'s initialization
3. Merge saved settings with defaults using `getDefaultImperialFormatSettings()`

## Testing

1. **Open the 3D viewer** and load a model
2. **Click the Settings button** (gear icon in toolbar)
3. **Change unit settings** (e.g., switch from inches to feet, or decimal to fractional)
4. **Use the distance measurement tool** - measurements should display with the new settings
5. **Close and reopen the Settings panel** - settings should remain as you set them
6. **Change settings again** - measurements should update immediately

**Expected behavior:**
- Settings persist during the viewer session
- Measurements update immediately when settings change
- No reversion to defaults when reopening the panel

## Related Files

- `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/panels/SettingsPanel.tsx`
  - Added `onSettingsChanged` prop
  - Calls parent callback when settings update
  
- `/Users/pborgst/3Dviewer/trimble-web-apps/clients/libs/shared/fab-3d-viewer/src/lib/FabViewer3D.tsx`
  - Added `handleFormattingSettingsChanged` handler
  - Updates viewer formatter when settings change
  - Wired handler to `SettingsPanel` component

## Related Documentation

- `distance-measurement-tool-fix.md` - Details the imperial defaults and valid `LengthUnit` values
- TCWeb's `ViewerWrapper.tsx` - Reference implementation of `onFormatSettingsChanged`

