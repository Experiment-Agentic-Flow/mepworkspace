# Trimble Connect Files Integration Analysis

## Executive Summary

**Question:** Is it plausible to load real Trimble Connect files in the Project Details "Files" tab?

**Answer:** ✅ **YES - HIGHLY PLAUSIBLE** with existing infrastructure.

The workspace already has:

- ✅ Trimble Connect API integration (`ProjectsService`, `ProjectFilesService`)
- ✅ Authentication via Corsa (shared with HCUI & LiveCount)
- ✅ Existing file browser component (`TrimbleConnectBrowserComponent`)
- ✅ NgRx state management for projects/files
- ✅ File download/upload capabilities

---

## Current State

### What EXISTS in the Codebase

#### 1. **Trimble Connect API Services** ✅

**Location:** `libs/shared/platform/projects/data-access/src/lib/services/projects.service.ts`

```typescript
// Get files and folders from Trimble Connect
getFilesAndFolders(projectId: string) {
  return this.httpClient.get<{ items: FSObject[] }>(
    `${this.projectConfig.connectURI}/files/fs/snapshot?projectId=${projectId}`
  );
}
```

**API Endpoint:**

- **Staging:** `https://app.stage.connect.trimble.com/tc/api/2.0/files/fs/snapshot?projectId={id}`
- **Production:** `https://app.connect.trimble.com/tc/api/2.0/files/fs/snapshot?projectId={id}`

**Returns:** `FSObject[]` from `trimble-connect-sdk`

#### 2. **File Operations Service** ✅

**Location:** `libs/shared/platform/project-files/data-access/src/lib/services/project-files.service.ts`

**Capabilities:**

- ✅ `downloadConnectFile(fileId)` - Download file as Blob
- ✅ `getConnectFileDownloadUrl(fileId)` - Get signed download URL
- ✅ `uploadFileToConnect(file, parentId)` - Upload files
- ✅ `getOrCreateFolder(name, projectId, parentId)` - Folder management

#### 3. **Existing Trimble Connect Browser** ✅

**Location:** `libs/fabui-design/sandbox/feature/src/lib/components/projects/trimble-connect-browser.component.ts`

**Features:**

- ✅ Lists all user's Trimble Connect projects
- ✅ Navigates into project folders
- ✅ Filters for `.trb` (3D model) files
- ✅ Integrates with NgRx `ProjectsFacade`
- ⚠️ **Currently disabled** (commented out in projects.component.ts line 42)

#### 4. **NgRx State Management** ✅

**Location:** `libs/shared/platform/projects/data-access`

**State includes:**

- `allProjects$` - Observable of all Trimble Connect projects
- `filesAndFolders$` - Observable of FSObjects (files/folders)
- `selectedProject$` - Currently selected project
- Actions: `loadCustomerProjects()`, `getFilesAndFolders()`

#### 5. **Authentication** ✅

- Uses existing Corsa authentication (same as HCUI, LiveCount, ECUI)
- No separate TC login required
- Token management handled automatically

---

## Implementation Requirements

### MINIMAL Implementation (Quick Win - ~4-8 hours)

**Goal:** Replace mock data with real Trimble Connect files in Project Details Files tab

#### Step 1: Create Service Method

**File:** `libs/fabui-design/sandbox/data-access/src/lib/services/trimble-connect-files.service.ts` (NEW)

```typescript
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { FSObject } from 'trimble-connect-sdk';

export interface TrimbleConnectFile {
  id: string;
  name: string;
  type: 'ifc' | 'trb' | 'rvt' | 'dwg' | 'pdf' | 'nwd' | 'nwc' | 'skp' | 'fbx' | 'obj' | 'folder';
  size: number;
  uploadDate: string;
  uploadedBy: string;
  parentFolderId?: string;
  isFolder: boolean;
  path?: string;
}

@Injectable({ providedIn: 'root' })
export class TrimbleConnectFilesService {
  private projectsService = inject(ProjectsService);

  /**
   * Get all files and folders for a Trimble Connect project
   */
  getProjectFiles(projectId: string): Observable<TrimbleConnectFile[]> {
    return this.projectsService
      .getFilesAndFolders(projectId)
      .pipe(map((response) => this.mapFSObjectsToFiles(response.items)));
  }

  /**
   * Map FSObject from Trimble Connect SDK to our FileItem interface
   */
  private mapFSObjectsToFiles(items: FSObject[]): TrimbleConnectFile[] {
    return items.map((item) => ({
      id: item.id,
      name: item.nm || 'Unnamed',
      type: this.getFileType(item.nm, item.tp),
      size: item.sz || 0,
      uploadDate: item.ctm || new Date().toISOString(),
      uploadedBy: item.cby?.name || 'Unknown',
      parentFolderId: item.pid,
      isFolder: item.tp === 'folder',
      path: item.path,
    }));
  }

  private getFileType(name: string, type: string): TrimbleConnectFile['type'] {
    if (type === 'folder') return 'folder';
    const ext = name.split('.').pop()?.toLowerCase();
    const typeMap = {
      ifc: 'ifc',
      trb: 'trb',
      rvt: 'rvt',
      dwg: 'dwg',
      pdf: 'pdf',
      nwd: 'nwd',
      nwc: 'nwc',
      skp: 'skp',
      fbx: 'fbx',
      obj: 'obj',
    };
    return typeMap[ext] || 'pdf';
  }

  /**
   * Filter files by parent folder
   */
  getFilesInFolder(allFiles: TrimbleConnectFile[], folderId: string | null): TrimbleConnectFile[] {
    return allFiles.filter((file) => (folderId ? file.parentFolderId === folderId : !file.parentFolderId));
  }
}
```

#### Step 2: Update Project Details Component

**File:** `libs/fabui-design/sandbox/feature/src/lib/components/project-details/project-details.component.ts`

**Changes:**

1. Inject `TrimbleConnectFilesService`
2. Replace `loadMockFileData()` with real API call
3. Map Trimble Connect project ID to files

```typescript
// Add to imports
import { TrimbleConnectFilesService } from '@hcworkspace/fabui-design/shared/data-access';

// Add to constructor
constructor(
  private trimbleConnectFilesService: TrimbleConnectFilesService,
  // ... existing injections
) {}

// Replace loadMockFileData() method
private loadRealFileData(): void {
  const project = this.project();
  if (!project?.trimbleConnectProjectId) {
    console.warn('No Trimble Connect project ID for this project');
    return;
  }

  this.loading.set(true);

  this.trimbleConnectFilesService.getProjectFiles(project.trimbleConnectProjectId)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (files) => {
        // Separate files and folders
        const fileItems = files.filter(f => !f.isFolder);
        const folderItems = files.filter(f => f.isFolder).map(f => ({
          id: f.id,
          name: f.name,
          parentFolderId: f.parentFolderId,
          itemCount: files.filter(child => child.parentFolderId === f.id).length,
          uploadDate: f.uploadDate,
          uploadedBy: f.uploadedBy
        }));

        // Update Trimble Connect source
        this.fileSources.update(sources => {
          const tcSource = sources.find(s => s.name === 'trimble-connect');
          if (tcSource) {
            tcSource.files = fileItems;
            tcSource.folders = folderItems;
          }
          return [...sources];
        });

        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load Trimble Connect files:', err);
        this.error.set('Failed to load files from Trimble Connect');
        this.loading.set(false);
      }
    });
}
```

#### Step 3: Update Project Model

**File:** `libs/fabui-design/sandbox/data-access/src/lib/models/project.model.ts`

**Add:**

```typescript
export interface Project {
  // ... existing fields
  trimbleConnectProjectId?: string; // Link to TC project
  projectSightId?: string; // Link to ProjectSight (future)
}
```

#### Step 4: Test with Real Project

**Prerequisites:**

- User must be authenticated with Trimble Identity
- Project must exist in Trimble Connect
- Project must have files uploaded

**Test Steps:**

1. Navigate to a Corsa project that's linked to a TC project
2. Go to "Files" tab
3. Expand "Trimble Connect" accordion
4. Should see real files/folders from TC

---

### FULL Implementation (Production-Ready - ~16-24 hours)

Includes everything in Minimal + :

#### Additional Features

1. **File Download**

   - Use existing `ProjectFilesService.downloadConnectFile(fileId)`
   - Show download progress
   - Handle large files

2. **File Upload**

   - Use existing `ProjectFilesService.uploadFileToConnect(file, parentId)`
   - Drag & drop interface
   - Upload progress indicators

3. **Folder Navigation**

   - Already implemented in Project Details (breadcrumbs exist)
   - Just needs real data

4. **File Preview**

   - PDF preview (use browser native)
   - Image preview (IFC, TRB thumbnails via TC API)
   - 3D model preview integration

5. **Search & Filter**

   - Already implemented (type filters, search box)
   - Works automatically with real data

6. **Bulk Operations**

   - Select multiple files
   - Bulk download
   - Bulk move/copy

7. **ProjectSight Integration**

   - Separate API endpoint for ProjectSight
   - Similar implementation to Trimble Connect
   - Different authentication flow (may need research)

8. **Error Handling**

   - Rate limiting
   - Network errors
   - Permission errors
   - Large file handling

9. **Caching**

   - Cache file list in NgRx store
   - Refresh on demand
   - Stale-while-revalidate pattern

10. **Real-time Updates**
    - WebSocket connection to TC
    - Auto-refresh when files change
    - Collaborative indicators

---

## API Reference

### Trimble Connect Files API v2.0

**Base URLs:**

- Staging: `https://app.stage.connect.trimble.com/tc/api/2.0`
- Production: `https://app.connect.trimble.com/tc/api/2.0`

#### Get Files & Folders Snapshot

```
GET /files/fs/snapshot?projectId={projectId}
```

**Response:**

```typescript
{
  items: FSObject[]
}

interface FSObject {
  id: string;        // File/folder ID
  nm: string;        // Name
  tp: string;        // Type: 'file' | 'folder'
  sz?: number;       // Size in bytes (files only)
  pid?: string;      // Parent ID
  ctm: string;       // Created time (ISO 8601)
  mtm: string;       // Modified time (ISO 8601)
  cby: {             // Created by
    id: string;
    name: string;
    tiduuid: string;
  };
  path?: string;     // Full path
}
```

#### Get File Download URL

```
GET /files/fs/{fileId}/downloadurl
```

**Response:**

```typescript
{
  id: string;
  versionId: string;
  url: string; // Signed URL for download
}
```

#### Upload File

```
POST /files/fs/upload?parentId={folderId}&parentType=folder
Body: { name: string }
```

**Response:** `FileUploadResponse` with presigned upload URL

---

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Project Details Page                     │
│  (libs/fabui-design/sandbox/feature/.../project-details)           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ calls getProjectFiles(projectId)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              TrimbleConnectFilesService                     │
│  (libs/fabui-design/sandbox/data-access/.../services)              │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ uses ProjectsService
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    ProjectsService                          │
│  (libs/shared/platform/projects/data-access)                │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ HTTP GET
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              Trimble Connect API v2.0                       │
│  https://app.connect.trimble.com/tc/api/2.0                 │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ Returns FSObject[]
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                Map to FileItem Interface                    │
│  (Transform FSObject → FileItem with type safety)           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ Update signals
                      ▼
┌─────────────────────────────────────────────────────────────┐
│              Render Files in UI                             │
│  - Trimble Connect accordion                                │
│  - File grid/list view                                      │
│  - Folder navigation                                        │
└─────────────────────────────────────────────────────────────┘
```

---

## Risk Assessment

### LOW RISK ✅

- **API exists and is proven** (used in HCUI, LiveCount, ECUI)
- **Authentication works** (Corsa single sign-on)
- **No new dependencies** required
- **Service layer exists** (`ProjectsService`, `ProjectFilesService`)
- **Type safety** via `trimble-connect-sdk` package

### MEDIUM RISK ⚠️

- **Project linking** - Need Corsa project → TC project mapping
- **Performance** - Large projects with 1000s of files
- **Pagination** - TC API may return limited results

### MITIGATION

1. **Project Linking:** Add `trimbleConnectProjectId` field to Corsa projects (database migration)
2. **Performance:** Use virtual scrolling for large file lists (already used in data grids)
3. **Pagination:** TC snapshot endpoint returns all items (no pagination needed)

---

## Dependencies

### Already Installed ✅

- `trimble-connect-sdk` - TypeScript types for TC API
- `@angular/common/http` - HTTP client
- `rxjs` - Reactive programming

### NO New Dependencies Required ✅

---

## Estimated Effort

| Scope                           | Time        | Complexity  |
| ------------------------------- | ----------- | ----------- |
| **Minimal (Replace mock data)** | 4-8 hours   | Low         |
| **+ File Download**             | +2-4 hours  | Low         |
| **+ File Upload**               | +4-6 hours  | Medium      |
| **+ ProjectSight Integration**  | +4-8 hours  | Medium-High |
| **+ Real-time Updates**         | +8-12 hours | High        |
| **TOTAL (Production-Ready)**    | 16-24 hours | Medium      |

---

## Recommendation

### Phase 1: Proof of Concept (NOW) ⭐

**Goal:** Validate feasibility with real data
**Effort:** 4-8 hours
**Deliverable:** Files tab shows real Trimble Connect files (read-only)

### Phase 2: Full Integration (Next Sprint)

**Goal:** Production-ready with upload/download
**Effort:** 12-16 additional hours
**Deliverable:** Complete file management in Project Details

### Phase 3: ProjectSight (Future)

**Goal:** Multi-source file management
**Effort:** 4-8 hours
**Deliverable:** ProjectSight files alongside TC files

---

## Sample Code - Complete Minimal Implementation

### 1. Service (NEW FILE)

**Path:** `libs/fabui-design/sandbox/data-access/src/lib/services/trimble-connect-files.service.ts`

```typescript
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ProjectsService } from '@hcworkspace/shared/platform/projects/data-access';
import { FSObject } from 'trimble-connect-sdk';

export interface TrimbleConnectFile {
  id: string;
  name: string;
  type: 'ifc' | 'trb' | 'rvt' | 'dwg' | 'pdf' | 'nwd' | 'nwc' | 'skp' | 'fbx' | 'obj' | 'folder';
  size: number;
  uploadDate: string;
  uploadedBy: string;
  parentFolderId?: string;
  isFolder: boolean;
}

@Injectable({ providedIn: 'root' })
export class TrimbleConnectFilesService {
  private projectsService = inject(ProjectsService);

  getProjectFiles(projectId: string): Observable<TrimbleConnectFile[]> {
    return this.projectsService
      .getFilesAndFolders(projectId)
      .pipe(map((response) => this.mapFSObjects(response.items)));
  }

  private mapFSObjects(items: FSObject[]): TrimbleConnectFile[] {
    return items.map((item) => ({
      id: item.id,
      name: item.nm || 'Unnamed',
      type: this.getFileType(item.nm, item.tp),
      size: item.sz || 0,
      uploadDate: item.ctm || new Date().toISOString(),
      uploadedBy: item.cby?.name || 'Unknown',
      parentFolderId: item.pid,
      isFolder: item.tp === 'folder',
    }));
  }

  private getFileType(name: string, type: string): TrimbleConnectFile['type'] {
    if (type === 'folder') return 'folder';
    const ext = name.split('.').pop()?.toLowerCase();
    return (ext as TrimbleConnectFile['type']) || 'pdf';
  }
}
```

### 2. Export from index (UPDATE)

**Path:** `libs/fabui-design/sandbox/data-access/src/index.ts`

```typescript
// Add this line:
export * from './lib/services/trimble-connect-files.service';
```

### 3. Component Changes (UPDATE)

**Path:** `libs/fabui-design/sandbox/feature/src/lib/components/project-details/project-details.component.ts`

```typescript
// Add import
import { TrimbleConnectFilesService } from '@hcworkspace/fabui-design/shared/data-access';

// In constructor
constructor(
  private trimbleConnectFilesService: TrimbleConnectFilesService,
  // ... existing
) {}

// Replace loadMockFileData() call in ngOnInit with:
private loadRealTrimbleConnectFiles(): void {
  // For POC, use a hardcoded TC project ID
  // TODO: Get from project.trimbleConnectProjectId
  const tcProjectId = 'YOUR_TC_PROJECT_ID_HERE';

  this.trimbleConnectFilesService.getProjectFiles(tcProjectId)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (files) => {
        const fileItems = files.filter(f => !f.isFolder);
        const folderItems = files.filter(f => f.isFolder).map(f => ({
          id: f.id,
          name: f.name,
          parentFolderId: f.parentFolderId,
          itemCount: files.filter(c => c.parentFolderId === f.id).length,
          uploadDate: f.uploadDate,
          uploadedBy: f.uploadedBy
        }));

        this.fileSources.update(sources => {
          const tc = sources.find(s => s.name === 'trimble-connect');
          if (tc) {
            tc.files = fileItems;
            tc.folders = folderItems;
          }
          return [...sources];
        });
      },
      error: (err) => console.error('TC file load failed:', err)
    });
}
```

---

## Conclusion

✅ **HIGHLY PLAUSIBLE** - All infrastructure exists.

The workspace already has:

- ✅ Trimble Connect API integration
- ✅ Authentication
- ✅ Service layer
- ✅ UI components (accordions, file grids, breadcrumbs)
- ✅ Type safety

**Next Steps:**

1. Create `TrimbleConnectFilesService` (~2 hours)
2. Update Project Details component (~2 hours)
3. Test with real TC project (~1 hour)
4. Add error handling & loading states (~1 hour)

**Total POC:** 4-8 hours for a working prototype with real data.
