# 3D Model Conversion Limitation

## Issue Summary

**Last Updated:** November 25, 2025  
**Status:** Investigation Complete - Backend Integration Required

The `fab-3d-viewer` component **cannot load raw IFC, RVT, or SKP files directly**. These files must be converted to TRB (Trimble Binary) format before they can be viewed in the 3D viewer.

**Investigation Findings:**
- ✅ Trimble Connect **does convert** IFC/RVT/SKP files automatically
- ✅ Files show `status: "PROCESSED"` in Trimble Connect
- ❌ Frontend **cannot access** the converted model URLs directly
- ❌ Requires **backend integration** with Model Coordination API

See detailed investigation: `apps/fabui/docs/ifc-model-loading-investigation.md`

### Error Message

```
❌ Error loading model: Error: Unknown model type: https://do-ro-us1.stage.dataocean.trimblecloud.com/s/53e7362b-cf8d-4d63-920c-93a0bbfa56f8.1?response-content-disposition=attachment%3B+filename%2A%3DUTF-8%27%27ApartmentBuilding2.skp
```

## Root Cause

When a user tries to load an IFC, RVT, or SKP file from the Project Data panel, the application:
1. Gets the **raw file download URL** from Trimble Connect
2. Passes this URL to `viewer.load()`
3. The viewer attempts to parse the file and **fails** because it doesn't support these formats natively

The viewer only supports:
- ✅ **TRB** (Trimble Binary) - Native format
- ❌ **IFC** (Industry Foundation Classes) - Requires conversion
- ❌ **RVT** (Revit) - Requires conversion  
- ❌ **SKP** (SketchUp) - Requires conversion

## Current Implementation

### What Works
- **TRB files** load directly without any conversion
- Files are properly detected by extension (`.trb`, `.ifc`, `.rvt`, `.skp`)
- UI shows an info button for files that need conversion

### What Doesn't Work
- **IFC/RVT/SKP files** cannot be loaded because:
  - We're using the raw file download URL
  - The viewer doesn't support these formats directly
  - We need the **converted/derivative model URL** instead

## Required Solution

To support IFC/RVT/SKP files, we need to integrate with **Trimble Connect's Model Coordination API**:

### Step 1: Check Conversion Status
```typescript
// Check if Trimble Connect has already converted the file
GET /model-coordination/v1/projects/{projectId}/models/{fileId}/status

Response:
{
  "status": "processed" | "processing" | "failed",
  "viewableUrl": "https://..."  // TRB derivative URL
}
```

### Step 2: Get Converted Model URL
```typescript
// Get the viewable derivative (TRB format)
GET /model-coordination/v1/projects/{projectId}/models/{fileId}/derivative

Response:
{
  "derivativeUrl": "https://...",  // This is what we load in the viewer
  "format": "trb"
}
```

### Step 3: Load Converted Model
```typescript
// Load the TRB derivative instead of the raw file
await viewer.load(derivativeUrl, {
  modelId: fileId,
  fitToView: true
});
```

## Alternative Approaches

### Option 1: Backend Conversion Service (Recommended)
Create a FAB UI backend service that:
- Monitors uploaded IFC/RVT/SKP files
- Triggers Trimble Connect conversion
- Listens for conversion completion via SignalR
- Stores the converted model URL in the database
- Provides an API endpoint for the frontend to check conversion status

**Example from LiveCount:**
```typescript
// LiveCount uses SignalR to listen for conversion events
hub.on<ModelConversionResponse>('ModelConversionCompleted')
  .pipe(
    map((message) => {
      return ModelsActions.updateJobModelFileDownloadUrl({
        jobModelId: message.jobModelId,
        downloadUrl: message.modelFileDownloadUrl  // TRB URL
      });
    })
  );
```

### Option 2: Frontend Polling (Not Recommended)
Poll Trimble Connect API to check conversion status:
- ❌ Slow (5-10 minute wait times)
- ❌ Unreliable (timeouts, rate limits)
- ❌ Poor UX (user has to wait and refresh)

### Option 3: Manual Conversion (Current Workaround)
Users must:
1. Download IFC/RVT/SKP file from Trimble Connect
2. Convert it to TRB using external tools
3. Re-upload the TRB file
- ❌ Manual process
- ❌ Requires technical knowledge
- ❌ Duplicate storage

## Current User Experience

When a user clicks the info button (ℹ️) on an IFC/RVT/SKP file:

```
⚠️ SKP files require backend conversion
   File: ApartmentBuilding2.skp
   The 3D viewer cannot load raw SKP files directly.
   These files must be converted to TRB format by Trimble Connect's backend services.
   Backend API integration is required to:
   1. Check if file has been converted by Trimble Connect
   2. Get the converted model URL (viewable derivative)
   3. Load the TRB model in the viewer

[Alert Dialog]
SKP files are not yet supported.

The file "ApartmentBuilding2.skp" needs to be converted to TRB format first.

Please contact your administrator to enable model conversion.
```

## Implementation Checklist

To fully support IFC/RVT/SKP files:

- [ ] Create backend API service for model conversion
- [ ] Integrate with Trimble Connect Model Coordination API
- [ ] Implement SignalR hub for real-time conversion updates
- [ ] Add conversion status tracking in database
- [ ] Update frontend to use converted model URLs
- [ ] Add conversion progress UI (spinner, percentage)
- [ ] Handle conversion failures gracefully
- [ ] Add retry logic for failed conversions
- [ ] Update file upload flow to trigger conversion automatically
- [ ] Add admin settings for conversion configuration

## References

- **Trimble Connect Model Coordination API**: (Documentation needed)
- **LiveCount Implementation**: `libs/livecount/models/data-access/src/lib/+state/models-orchestrator/models-orchestrator.effects.ts`
- **Model Conversion Response Interface**: `libs/livecount/models/model/src/lib/model-conversion-response.ts`
- **FAB 3D Viewer**: `apps/fabui/src/assets/fab-3d-viewer/`

## Files Modified

- `libs/fabui/learning/feature/src/lib/components/viewer-3d/components/model-panel/model-panel.component.ts`
  - Updated `requestModelConversion()` to show clear error message
  - Added detailed console warnings explaining the limitation
  
- `libs/fabui/learning/feature/src/lib/components/viewer-3d/components/model-panel/model-panel.component.html`
  - Changed convert button icon from `update` to `info`
  - Updated button title to indicate "not yet supported"

## Next Steps

1. **Immediate**: Document this limitation for users and stakeholders
2. **Short-term**: Prioritize backend API development for model conversion
3. **Long-term**: Implement full conversion pipeline with real-time updates

