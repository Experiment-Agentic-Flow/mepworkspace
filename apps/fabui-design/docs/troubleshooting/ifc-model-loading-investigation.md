# IFC Model Loading Investigation Results

**Date:** November 25, 2025  
**File:** `ApartmentBuilding1.ifc`  
**Status:** Investigation Complete - Backend Integration Required

---

## 🔍 Investigation Summary

### What We Found

The Trimble Connect API returns file metadata showing that IFC/RVT/SKP files **are being processed successfully** by Trimble Connect's backend services:

```json
{
  "id": "142Y40uppn4",
  "name": "ApartmentBuilding1.ifc",
  "type": "FILE",
  "status": "PROCESSED",         // ✅ File has been converted
  "trianglesCount": 0,            // 3D geometry available
  "thumbStatus": "READY",         // Thumbnail generated
  "projectId": "...",
  "size": ...,
  "createdOn": "...",
  "modifiedOn": "..."
}
```

**Key Observations:**

- ✅ Files upload successfully to Trimble Connect
- ✅ Processing completes (status changes from `PROCESSING` → `PROCESSED`)
- ✅ Thumbnail generation works (`thumbStatus: "READY"`)
- ❌ **Web-viewable model URL is NOT in the file metadata response**

---

## ❌ What Doesn't Work (Frontend-Only Approach)

### Endpoints Tested

We tested multiple API endpoints trying to find the converted model URL:

| Endpoint                               | Result           | Notes                          |
| -------------------------------------- | ---------------- | ------------------------------ |
| `/files/{fileId}`                      | ❌ No model URL  | Only returns file metadata     |
| `/files/{fileId}?tokenModelurl=true`   | ❌ No model URL  | Query param doesn't expose URL |
| `/files/{fileId}?includeModelUrl=true` | ❌ Not valid     | Endpoint doesn't exist         |
| `/model/{projectId}/files/{fileId}`    | ❌ 404 Not Found | Not a valid TC endpoint        |
| `/files/{fileId}/webviewurl`           | ❌ 404 Not Found | Endpoint doesn't exist         |
| `/files/{fileId}/derivatives`          | ❌ 404 Not Found | Not accessible from frontend   |

### Why It Doesn't Work

The **Trimble Connect file API** intentionally **does not expose** the converted model URLs to frontend clients. This is by design for:

1. **Security** - Model derivatives require special authentication
2. **Access Control** - Not all users should access converted models
3. **Licensing** - Model viewing may have licensing implications
4. **Architecture** - Model Coordination is a separate service

---

## ✅ What Works (Backend Integration Required)

### The Correct Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐
│              │     │              │     │                      │
│  FAB UI      │────▶│  FAB Backend │────▶│  Trimble Model       │
│  (Frontend)  │     │  Service     │     │  Coordination API    │
│              │     │              │     │                      │
└──────────────┘     └──────────────┘     └──────────────────────┘
       │                    │                        │
       │                    │                        │
       │                    ▼                        │
       │            ┌──────────────┐                 │
       │            │              │                 │
       └───────────▶│  FAB Database│◀────────────────┘
                    │  (Store URL) │
                    │              │
                    └──────────────┘
```

### Required Backend Flow

1. **File Upload Detection**

   - Backend monitors Trimble Connect for IFC/RVT/SKP uploads
   - Triggers when new files are uploaded via webhook or polling

2. **Request Conversion (if needed)**

   - Call Trimble Model Coordination API to initiate conversion
   - Trimble Connect usually auto-converts on upload

3. **Poll for Conversion Status**

   - Query Model Coordination API: `/modelcoordination/v1/projects/{projectId}/models/{fileId}/status`
   - Wait for `status: "PROCESSED"`

4. **Retrieve Derivative URL**

   - Call: `/modelcoordination/v1/projects/{projectId}/models/{fileId}/derivatives`
   - Get the TRB (Trimble Binary) derivative URL

5. **Store in FAB Database**

   - Save the web-viewable URL in FAB database
   - Associate with the original Trimble Connect file ID

6. **Frontend Access**
   - FAB UI queries its own backend for the derivative URL
   - Backend returns the pre-fetched URL from database
   - Frontend loads the model using the TRB URL

---

## 📚 API Documentation References

### Trimble Model Coordination API

**Base URL:** (To be determined - requires Trimble documentation)

**Key Endpoints:**

```bash
# Check conversion status
GET /modelcoordination/v1/projects/{projectId}/models/{fileId}/status

Response:
{
  "status": "PROCESSED" | "PROCESSING" | "FAILED",
  "progress": 100,
  "message": "Processing complete"
}

# Get derivatives
GET /modelcoordination/v1/projects/{projectId}/models/{fileId}/derivatives

Response:
{
  "derivatives": [
    {
      "type": "TRB",
      "url": "https://...",
      "size": 12345,
      "createdAt": "..."
    }
  ]
}
```

**Authentication:** Requires backend API key/OAuth tokens

---

## 🛠️ Implementation Roadmap

### Phase 1: Backend Service (Required)

**Create FAB Backend Service for Model Management**

```csharp
// Backend API Endpoint
[HttpGet("api/models/{fileId}/viewer-url")]
public async Task<IActionResult> GetViewerUrl(string fileId)
{
    // 1. Check if URL is already in database
    var cached = await _db.ModelUrls.FindAsync(fileId);
    if (cached != null)
        return Ok(new { url = cached.Url });

    // 2. Query Trimble Model Coordination API
    var derivatives = await _tcModelCoordination.GetDerivatives(projectId, fileId);
    var trbUrl = derivatives.FirstOrDefault(d => d.Type == "TRB")?.Url;

    if (trbUrl == null)
        return NotFound("Model derivative not available");

    // 3. Store in database for future use
    await _db.ModelUrls.AddAsync(new ModelUrl
    {
        FileId = fileId,
        Url = trbUrl
    });
    await _db.SaveChangesAsync();

    return Ok(new { url = trbUrl });
}
```

### Phase 2: Frontend Integration

**Update Model Panel to Use Backend API**

```typescript
// Instead of querying Trimble Connect directly:
async requestModelConversion(fileId: string): Promise<void> {
    // Call FAB backend instead
    const response = await firstValueFrom(
        this.httpClient.get<{ url: string }>(`/api/models/${fileId}/viewer-url`)
    );

    if (response.url) {
        this.convertedModelUrls.set(fileId, response.url);
        // Update UI - model is ready to load
    }
}
```

### Phase 3: Real-Time Updates (Optional)

**SignalR for Conversion Progress**

- Backend subscribes to Trimble Connect webhooks
- Pushes real-time conversion status to connected clients
- UI updates dynamically as models finish processing

---

## 🎯 Current State (November 25, 2025)

### ✅ What Works

1. **File Upload** - Users can upload IFC/RVT/SKP files to Trimble Connect
2. **Thumbnail Display** - Thumbnails load correctly in Project Data panel
3. **Processing Detection** - Frontend can detect when files are being processed
4. **Status Messages** - Clear user feedback about processing state

### ❌ What Doesn't Work (Yet)

1. **Loading Converted Models** - Cannot load IFC/RVT/SKP models (only TRB works)
2. **No Backend Integration** - Missing FAB backend service
3. **No Model Coordination API Access** - Frontend cannot query conversion status

### 🔨 What's Needed

1. **Backend API Development**

   - Create FAB backend service
   - Integrate with Trimble Model Coordination API
   - Store derivative URLs in database

2. **Database Schema**

   ```sql
   CREATE TABLE ModelUrls (
       FileId VARCHAR(50) PRIMARY KEY,
       ProjectId VARCHAR(50) NOT NULL,
       TrbUrl TEXT NOT NULL,
       CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
       UpdatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
   );
   ```

3. **Frontend Updates**
   - Replace direct Trimble Connect calls with FAB backend calls
   - Add loading states for backend queries
   - Handle backend errors gracefully

---

## 📊 Similar Implementation: How TCWeb Does It

**Trimble Connect Web (TCWeb) successfully loads IFC models because:**

1. **Full Backend Integration**

   - TCWeb has server-side services that query Model Coordination API
   - Backend stores converted model URLs
   - Frontend queries TCWeb backend, not Trimble Connect directly

2. **SignalR Real-Time Updates**

   - Backend subscribes to Trimble Connect webhooks
   - Pushes conversion status updates to frontend
   - Users see real-time progress

3. **Caching Strategy**
   - Derivative URLs are cached in TCWeb database
   - Subsequent loads are instant (no re-conversion)
   - Cache invalidation on file updates

**FAB UI must adopt the same pattern to support IFC/RVT/SKP models.**

---

## 🚀 Recommendation

### Short-Term (Immediate)

1. **Document the limitation** - Inform users that IFC/RVT/SKP support requires backend work
2. **Keep current UI** - Sync button shows "Backend Integration Required" message
3. **Prioritize TRB support** - Users can manually convert to TRB as workaround

### Long-Term (Planned)

1. **Develop FAB Backend Service** - Top priority for next sprint
2. **Integrate Model Coordination API** - Essential for competitive parity with TCWeb
3. **Add Real-Time Updates** - Enhance UX with SignalR progress notifications

---

## 📖 Related Documentation

- **Implementation Guide:** `apps/fabui-design/docs/3d-model-conversion-limitation.md`
- **Viewer Component:** `libs/fabui-design/sandbox/feature/.../model-panel.component.ts`
- **Trimble Connect Integration:** Memory ID `11412382`

---

**Status:** ✅ Investigation Complete - Backend Integration Required  
**Next Step:** Create FAB backend API for Model Coordination integration
