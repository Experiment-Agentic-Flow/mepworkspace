# Rollback Instructions: FAB UI 3D Viewer Service Refactor

**Date:** November 25, 2025  
**Purpose:** Instructions to rollback if the FAB UI-specific service refactor doesn't work

## What Was Changed

We attempted to move FAB UI-specific 3D viewer functionality OUT of shared platform libraries and INTO FAB UI-specific services.

## Current State (Before Refactor)

### ProjectFilesFacade (`libs/shared/platform/project-files/data-access/src/lib/+state/project-files.facade.ts`)

Has these FAB UI-specific methods:

- `getConnectFileDownloadUrl(fileId: string, format?: string)` - Line 62-64
- `convertFileToTRB(project: any, file: any)` - Line 66-68

### ProjectFilesService (`libs/shared/platform/project-files/data-access/src/lib/services/project-files.service.ts`)

Has these FAB UI-specific methods:

- `triggerFileConversion(project, file)` - Lines 114-128
- `pollConversionStatus(project, fileId, versionId, ...)` - Lines 139-173
- `convertFileToTRB(project, file)` - Lines 181-184

## Rollback Steps

If the refactor fails, follow these steps:

### 1. Restore Shared Library Files

```bash
# From workspace root
cd /Users/pborgst/mepworkspace2/mepworkspace

# Check git status to see what changed
git status

# Restore the shared library files
git checkout libs/shared/platform/project-files/data-access/src/lib/+state/project-files.facade.ts
git checkout libs/shared/platform/project-files/data-access/src/lib/services/project-files.service.ts
```

### 2. Restore viewer-3d.component.ts

```bash
# Restore the viewer component
git checkout libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.ts
```

### 3. Delete New FAB UI Service (if created)

```bash
# Remove the new service file
rm libs/fabui-design/sandbox/data-access/src/lib/services/fabui-3d-viewer.service.ts
rm libs/fabui-design/sandbox/data-access/src/lib/services/fabui-3d-viewer.service.spec.ts
```

### 4. Verify Application Runs

```bash
# Clear cache and restart
rm -rf .angular/cache node_modules/.cache
npx nx serve fabui
```

## Current Working Implementation

The viewer component (`libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/viewer-3d.component.ts`) uses:

```typescript
// Line 5: Import
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';

// Line 17: Injection
private projectFilesFacade = inject(ProjectFilesFacade);

// Line 277: Get download URL with format conversion
const downloadUrlResponse = await this.projectFilesFacade.getConnectFileDownloadUrl(modelId, format);

// Line 320: Trigger file conversion
await this.projectFilesFacade.convertFileToTRB(project, file);
```

## Git Commands for Full Rollback

```bash
# If you want to rollback ALL changes from this refactor session
git diff HEAD  # Review all changes
git checkout .  # Discard all changes (CAREFUL!)

# OR selectively rollback
git checkout HEAD -- libs/shared/platform/project-files/
git checkout HEAD -- libs/fabui-design/sandbox/feature/src/lib/components/viewer-3d/
git checkout HEAD -- libs/fabui-design/sandbox/data-access/src/lib/services/
```

## Testing After Rollback

1. Navigate to FAB UI Learning page
2. Open 3D Viewer tab
3. Click "Project Data" panel
4. Select a Trimble Connect project
5. Toggle model visibility (load/unload)
6. Verify IFC/RVT conversion works

## Contact

If rollback issues persist, the shared library implementation was working correctly before this refactor attempt.
