# File Conversion Status Indicator

## Overview
Added visual indicators to show when RVT/IFC/SKP/Tekla files need to be converted to TRB format before viewing in the 3D viewer.

## Implementation

### 1. FabUi3DViewerService - Conversion Status Check
**File:** `libs/fabui/learning/data-access/src/lib/services/fabui-3d-viewer.service.ts`

Added new method to check if a file has already been converted:

```typescript
/**
 * Check if a file has already been converted to TRB format
 * Tries to get the download URL with format=trb parameter
 * 
 * @param fileId - The file ID to check
 * @returns Promise that resolves to true if conversion exists, false otherwise
 */
async isFileConvertedToTRB(fileId: string): Promise<boolean> {
  try {
    await this.getConnectFileDownloadUrl(fileId, 'trb');
    return true; // If we get a URL, it's converted
  } catch (error: any) {
    if (error?.status === 404) {
      return false; // 404 means not converted yet
    }
    // For other errors, log and assume not converted
    console.warn(`⚠️ Error checking conversion status for ${fileId}:`, error);
    return false;
  }
}
```

**How it works:**
- Attempts to get the download URL with `format=trb` parameter
- If successful (200 OK), the file is already converted
- If 404 Not Found, the file needs conversion
- For other errors, assumes not converted

### 2. ModelPanelComponent - Status Tracking
**File:** `libs/fabui/learning/feature/src/lib/components/viewer-3d/components/model-panel/model-panel.component.ts`

Added three new signals to track conversion state:

```typescript
// Conversion status for files (fileId -> isConverted)
// True if TRB conversion is available, false if needs conversion
fileConversionStatus = signal<Map<string, boolean>>(new Map());

// Conversion in progress states (fileId -> isConverting)
fileConversionInProgress = signal<Map<string, boolean>>(new Map());
```

**New Methods:**

#### `checkConversionStatusForFiles(files: FSObject[])`
- Called automatically when files are loaded from Trimble Connect
- Checks conversion status for IFC/RVT/SKP/Tekla files in parallel
- Updates `fileConversionStatus` signal with results
- Logs results to console for visibility

#### `isFileConverted(fileId: string)`
- Helper to check if a specific file is converted
- Used in template to show/hide conversion button

#### `isFileConversionInProgress(fileId: string)`
- Helper to check if conversion is actively running
- Shows spinner during conversion

#### `triggerFileConversion(file: FSObject)`
- Shows confirmation dialog before starting conversion
- Updates `fileConversionInProgress` during conversion
- Updates `fileConversionStatus` on success
- Shows alert on completion or failure
- Uses `fabUi3DViewerService.convertFileToTRB()` for the actual conversion

### 3. UI Changes
**File:** `libs/fabui/learning/feature/src/lib/components/viewer-3d/components/model-panel/model-panel.component.html`

#### Conversion Button (Update Icon)
Added a new button that appears for files needing conversion:

```html
<!-- Conversion button for files that need conversion -->
@if (isValid3DModelFile(file) && needsConversion(file) && !isFileConverted(file.id)) {
  <button 
    class="action-icon-btn conversion-btn"
    [disabled]="isFileConversionInProgress(file.id)"
    [title]="isFileConversionInProgress(file.id) ? 'Converting...' : 'Convert file to viewable format'"
    (click)="triggerFileConversion(file)">
    @if (isFileConversionInProgress(file.id)) {
      <div class="spinner-icon"></div>
    } @else {
      <i class="modus-icons">update</i>
    }
  </button>
}
```

**Button appears when:**
- File is a valid 3D model type (IFC/RVT/SKP/Tekla)
- File needs conversion (not a TRB file)
- File is NOT already converted (404 on TRB download URL check)

**Button states:**
- ⟳ **Update icon** - File needs conversion, click to convert
- ⏳ **Spinner** - Conversion in progress
- ✓ **Hidden** - File is already converted (shows visibility button instead)

#### Visibility Button Enhancement
Modified the visibility toggle button to be disabled when conversion is needed:

```html
[disabled]="isModelLoading(file.id) || (needsConversion(file) && !isFileConverted(file.id))"
[title]="... (needsConversion(file) && !isFileConverted(file.id) ? 'Convert file first' : ...)"
```

**Button is disabled when:**
- Model is currently loading
- File needs conversion AND is not yet converted

### 4. Styling
**File:** `libs/fabui/learning/feature/src/lib/components/viewer-3d/components/model-panel/model-panel.component.scss`

Added special styling for the conversion button:

```scss
// Conversion button - special styling
&.conversion-btn {
  color: #da212c; // Trimble red for attention
  
  &:hover {
    background: #fef2f2;
    color: #b91c1c; // Darker red on hover
  }
  
  &:active {
    background: #fee2e2;
    color: #991b1b;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}
```

**Design choices:**
- Red color scheme for attention (file needs action)
- Consistent sizing with other action buttons (1.75rem)
- Clear hover/active states
- Disabled state with reduced opacity

## User Experience

### Workflow
1. **User opens Project Data panel** → Files load from Trimble Connect
2. **System checks conversion status** → Queries each IFC/RVT/SKP file for TRB availability
3. **Status indicators display:**
   - ⟳ Red "update" button = needs conversion
   - 👁️ Visibility toggle = ready to view (TRB exists)
4. **User clicks update button** → Confirmation dialog appears
5. **Conversion starts** → Button shows spinner, status logged to console
6. **Conversion completes** → Success alert shown, update button disappears, visibility button enabled

### Console Output
The feature provides detailed console logging:

```
🔍 Checking conversion status for 2 file(s)...
   Building_Model.rvt: ⚠️ Needs conversion
   Floor_Plan.ifc: ✅ Converted
```

### Error Handling
- **404 on status check** → Normal, means not converted yet
- **Conversion already in progress** → Ignores and continues (not an error)
- **Conversion fails** → Alert shown with error message and suggestion to try in TC Web
- **Other API errors** → Logged and assumes not converted

## Benefits

1. **Visibility** - Users can immediately see which files need conversion
2. **Self-service** - Users can trigger conversions directly from FAB UI
3. **Progress feedback** - Spinner and console logging show conversion progress
4. **Non-blocking** - Checks run asynchronously, doesn't slow down UI
5. **Persistent** - Status cached per file, reduces API calls

## Technical Notes

- Status checks run in parallel using `Promise.all()` for performance
- Status is stored in signal maps for reactive updates
- Icon from [Modus Icons](https://modus-icons.trimble.com/modus-outlined/update/)
- Matches existing button patterns (action-icon-btn)
- Uses existing conversion infrastructure (`convertFileToTRB`)
- Works with all file types: IFC, RVT, SKP, Tekla

## Future Enhancements

Potential improvements:
- Progress percentage display during conversion
- Auto-refresh after successful conversion
- Batch conversion for multiple files
- Conversion history/cache in localStorage
- Visual badge on file thumbnail showing status

