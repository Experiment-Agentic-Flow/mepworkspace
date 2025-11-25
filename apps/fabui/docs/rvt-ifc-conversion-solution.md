# RVT/IFC/SKP Model Conversion Solution

## Overview

Trimble Connect requires IFC, RVT, and SKP files to be converted to TRB format before they can be viewed in the 3D viewer. This document explains how the conversion process works and how it's implemented in FAB UI.

## How Trimble Connect Conversion Works

### The Problem
- **Direct Loading**: You cannot directly load IFC/RVT/SKP files in the Web3D viewer - they must be in TRB format
- **Conversion Required**: Trimble Connect must convert these files to TRB format on the server side
- **404 Error**: Requesting `?format=trb` returns 404 if the file hasn't been converted yet

### The Solution: Assimilation API

Trimble Connect provides an **assimilation API** to trigger and monitor conversions:

1. **`TCPSClient.assimilateFile(project, file, 'TRB')`** - Triggers the conversion process
2. **`TCPSClient.getFileStatus(project, fileId, versionId, 'trb')`** - Polls conversion status
   - Returns 0-100 for progress percentage
   - Returns 100 when complete
   - Returns negative value for errors

## Implementation

### 1. Service Layer (`project-files.service.ts`)

Added three methods to handle conversion:

```typescript
// Trigger conversion
async triggerFileConversion(project: Project, file: FileEntry): Promise<void>

// Poll status until complete (max 5 minutes, check every 5 seconds)
async pollConversionStatus(
  project: Project, 
  fileId: string, 
  versionId: string,
  maxAttempts: number = 60,
  pollInterval: number = 5000
): Promise<number>

// Combined: trigger and wait
async convertFileToTRB(project: Project, file: FileEntry): Promise<void>
```

### 2. Facade Layer (`project-files.facade.ts`)

Exposed the conversion method:

```typescript
convertFileToTRB(project: any, file: any): Promise<void>
```

### 3. Viewer Component (`viewer-3d.component.ts`)

Updated model loading flow:

```
1. Try to load with ?format=trb
2. If 404 error:
   a. Prompt user to confirm conversion
   b. Call convertFileToTRB (triggers + waits)
   c. Retry loading with converted file
3. Load model in viewer
```

## User Experience

### First Time Loading (Unconverted File)
1. User clicks visibility eye icon on IFC/RVT/SKP file
2. System detects file needs conversion (404 response)
3. User sees confirmation dialog:
   ```
   This RVT file needs to be converted before viewing.
   
   This process may take a few minutes. Would you like to start the conversion now?
   ```
4. If user clicks OK:
   - Conversion starts (shows console progress: 0%, 25%, 50%, 75%, 100%)
   - Model loads automatically when complete
5. If user clicks Cancel:
   - Operation stops, no conversion triggered

### Subsequent Loads (Already Converted)
- File loads immediately
- No conversion needed
- Same as TRB files

## Technical Details

### Conversion Parameters
- **Format**: Always `'TRB'` for 3D viewing
- **Max Wait Time**: 5 minutes (60 attempts × 5 seconds)
- **Poll Interval**: 5 seconds between status checks
- **Progress Updates**: Console logs show 0-100% progress

### Error Handling
- **Timeout**: If conversion takes > 5 minutes, show error
- **Conversion Failure**: If status < 0, show error
- **Already Processing**: If file is already being converted (400/InvalidOperation), continue polling
- **Network Errors**: Caught and re-thrown with descriptive messages
- **User Cancellation**: Clean error message

### File Type Detection
Files requiring conversion:
- `.ifc` - IFC (Industry Foundation Classes)
- `.rvt` - Revit
- `.skp` - SketchUp
- `.tekla` - Tekla models

Files loading directly:
- `.trb` - Trimble Binary (native format)

## Comparison with TCWeb

Our implementation matches Trimble Connect Web's approach:

| Aspect | TCWeb | FAB UI |
|--------|-------|--------|
| Conversion Trigger | `assimilateFile()` | ✅ Same |
| Status Polling | `getFileStatus()` | ✅ Same |
| User Feedback | Progress in file tree | Console + dialogs |
| Error Handling | State: "assimilationFailed" | Alert dialogs |
| Cancellation | Supported | Not yet (future enhancement) |

## Future Enhancements

Potential improvements:
1. **Visual Progress Bar**: Replace console logs with UI progress indicator
2. **Cancellation Support**: Add cancel button during conversion
3. **Background Conversion**: Queue conversions, don't block UI
4. **Retry Logic**: Auto-retry failed conversions
5. **Pre-conversion**: Convert files when project opens (proactive)
6. **Status Persistence**: Remember conversion state across sessions

## References

- **Trimble Connect SDK**: `trimble-connect-sdk` npm package
- **TCPS API**: `TCPSClient.assimilateFile()`, `TCPSClient.getFileStatus()`
- **TCWeb Implementation**: `ViewerWrapper.tsx` lines 1953-2003
- **FAB UI Implementation**: This solution

## Testing

To test the conversion flow:

1. Open FAB UI 3D Viewer
2. Select a project with an unconverted IFC/RVT file
3. Click visibility icon on the file
4. Confirm conversion in dialog
5. Watch console for progress (0-100%)
6. Model should load when complete

To test with an already-converted file:
1. Load the file once (triggers conversion)
2. Reload the page
3. Load same file again (should be instant)

