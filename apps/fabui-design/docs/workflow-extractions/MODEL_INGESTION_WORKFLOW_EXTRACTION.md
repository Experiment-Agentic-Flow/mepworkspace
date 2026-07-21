# Model Ingestion Feature Workflow Extraction

**Purpose:** Source document for user story generation  
**Detail Level:** Granular (step-by-step UI interactions)  
**Format:** Gherkin-style scenarios  
**Source:** Derived from video transcript by Product Team (2026-06-22)  
**Recording:** `ModelIngestion.mp4`  
**Transcript:** `dovetail-transcript-2026-06-22.csv`

---

## Table of Contents

1. [Review Project Model Overview](#1-review-project-model-overview)
2. [Fetch New Models from Trimble Connect](#2-fetch-new-models-from-trimble-connect)
3. [Classify New Models as Fabrication or Other](#3-classify-new-models-as-fabrication-or-other)
4. [Import New Fabrication Model into Corsa](#4-import-new-fabrication-model-into-corsa)
5. [Handle New Version Alerts for Existing Fabrication Models](#5-handle-new-version-alerts-for-existing-fabrication-models)
6. [Verify Sync State with Trimble Connect](#6-verify-sync-state-with-trimble-connect)
7. [Use Multiple Entry Points to Reach the Same Model Ingestion Flow](#7-use-multiple-entry-points-to-reach-the-same-model-ingestion-flow)

---

## Source Reference Mapping

Timestamps (approximate) from `ModelIngestion.mp4`. Each range maps to the workflow categories it informs.

| Timestamp range | Speaker moment                                                                                    | Categories informed |
| --------------- | ------------------------------------------------------------------------------------------------- | ------------------- |
| 00:00 - 00:34   | Project details page shows model overview (fabrication vs other).                                 | 1                   |
| 00:34 - 01:56   | Definition of fabrication model vs other model.                                                   | 1, 3                |
| 01:56 - 02:39   | Existing fabrication model shows yellow background due to new version; fetch button intro.        | 2, 5                |
| 02:39 - 03:40   | Fetch detects a new model; open 3D viewer and project data panel.                                 | 2, 7                |
| 03:40 - 04:20   | App prompts classification: use for fabrication (yes) or not (no).                                | 3                   |
| 04:20 - 05:41   | User previews model, chooses yes, ingestion starts, BOM extraction, fabrication count increments. | 4                   |
| 05:41 - 06:12   | Refresh reports no new model found; New Model section hidden.                                     | 6                   |
| 06:12 - 07:11   | Same fetch flow can start from project details or inside 3D viewer.                               | 7, 2                |
| 07:11 - 08:17   | User chooses no path; model goes to Other Models and count increments.                            | 3                   |
| 08:17 - 08:58   | Recap: New Model section disappears after decision; refresh confirms sync.                        | 3, 6                |

---

## 1. Review Project Model Overview

### Flow Diagram

```mermaid
flowchart LR
    ProjectList["Projects list"] -->|"Open project details"| ProjectDetails["Project details page"]
    ProjectDetails -->|"Open model summary"| ModelSummary["Model overview panel"]
    ModelSummary -->|"Show counts"| CountsShown["Fabrication models count + Other models count"]
    CountsShown -->|"New version exists"| VersionAlert["Existing fabrication model highlighted with warning style"]
```

### 1.1 View Segmented Model Counts on Project Details

```gherkin
GIVEN I am on a Project details page
WHEN I view the model overview panel
THEN I see model counts separated into "Fabrication Models" and "Other Models"
AND each section reflects the current number of models in that category
```

### 1.2 Understand Fabrication vs Other Model Intent

```gherkin
GIVEN I am evaluating models in the project
WHEN the application presents model categories
THEN "Fabrication Models" represent models intended for fabrication workflows
AND "Other Models" represent reference-only models that are not used for fabrication
```

### 1.3 See Version Alert on Existing Fabrication Model

```gherkin
GIVEN a Fabrication Model already exists in Corsa
AND Trimble Connect has a newer version of that model
WHEN I view the Fabrication Models section
THEN that model is visually flagged as needing attention
AND the alert indicates user action is required for version handling
```

---

## 2. Fetch New Models from Trimble Connect

> The fetch control is always visible, scan progress appears inline on the button, and an empty scan result uses a temporary toast instead of inline panel messaging.

### Flow Diagram

```mermaid
flowchart LR
    Idle["Project in sync"] -->|"Click Fetch New Models"| Scanning["Button shows inline scan state"]
    Scanning -->|"New model found"| Candidate["New model candidate shown in New Model section"]
    Scanning -->|"No model found"| Toast["Temporary toast: no new models found"]
```

### 2.1 Trigger Scan from Fetch New Models Button

```gherkin
GIVEN I am on the Project details page or inside the 3D Viewer project models panel
WHEN I click "Fetch New Models"
THEN Corsa starts scanning the connected Trimble Connect project
AND the Fetch New Models button remains visible with inline scanning feedback while detection is in progress
```

### 2.2 Show Newly Detected Model Candidate

```gherkin
GIVEN Trimble Connect contains a model that is not yet classified in Corsa
WHEN the scan completes
THEN the model appears in a "New Model" decision area
AND the model name is visible so I can identify the candidate before deciding
```

### 2.3 Keep Fetch Behavior Consistent Across Entry Points

```gherkin
GIVEN I can access model ingestion from either Project details or the 3D Viewer
WHEN I click "Fetch New Models" from either location
THEN the same scan and detection logic is executed
AND the same candidate decision flow is presented
```

### 2.4 Show Toast When No New Model Is Found

```gherkin
GIVEN the Fetch New Models button is visible
WHEN I click "Fetch New Models" and the scan completes with no new candidates
THEN a temporary toast notification appears confirming no new models were found
AND the toast dismisses automatically
AND the Fetch New Models button remains visible and available for future scans
```

---

## 3. Classify New Models as Fabrication or Other

### Flow Diagram

```mermaid
flowchart LR
    NewModel["New model candidate"] -->|"Click Yes"| FabricationPath["Classify as Fabrication Model"]
    NewModel -->|"Click No"| OtherPath["Classify as Other Model"]
    FabricationPath --> DecisionDone["New Model section dismissed"]
    OtherPath --> DecisionDone
```

### 3.1 Prompt User to Choose Model Classification

```gherkin
GIVEN a new model candidate is detected
WHEN the candidate is shown in the New Model section
THEN I am prompted to choose whether the model should be used for fabrication
AND the interface provides explicit yes/no actions for this decision
```

### 3.2 Classify Candidate as Fabrication Model

```gherkin
GIVEN a new model candidate is shown in the New Model section
WHEN I choose "Yes" to use it for fabrication
THEN the model is routed into the Fabrication Models section
AND the Fabrication Models count increases after processing completes
```

### 3.3 Classify Candidate as Other Model

```gherkin
GIVEN a new model candidate is shown in the New Model section
WHEN I choose "No" for fabrication use
THEN the model is routed into the Other Models section
AND the Other Models count increases
```

### 3.4 Clear Decision Prompt After Classification

```gherkin
GIVEN a candidate decision has been made with either Yes or No
WHEN classification is saved
THEN the New Model section disappears
AND no pending candidate prompt remains unless another new model is detected
```

### 3.5 Reclassify an Other Model to Fabrication via Kebab Menu

```gherkin
GIVEN a model is in the Other Models section
WHEN I open the model's action menu and select "Ingest as Fab"
THEN the fabrication ingestion workflow starts for that model
AND the model moves to Fabrication Models when ingestion completes
AND no "Move to Other Models" or "Remove from project" option is shown for Fabrication model rows
```

---

## 4. Import New Fabrication Model into Corsa

### Flow Diagram

```mermaid
flowchart LR
    Candidate["Candidate model"] -->|"Preview in viewer"| Previewed["Model visually checked in 3D viewer"]
    Previewed -->|"Confirm Yes"| Ingesting["Analyze geometry and extract BOM"]
    Ingesting --> Imported["Model stored in Corsa database"]
    Imported --> UpdatedCounts["Fabrication model count updated"]
```

### 4.1 Preview Candidate Before Import Decision

```gherkin
GIVEN a new model candidate is shown
WHEN I open the model in the 3D viewer from the candidate controls
THEN I can visually verify it is the intended model before importing
```

### 4.2 Start Ingestion Pipeline After Fabrication Confirmation

```gherkin
GIVEN I have verified a new candidate model
WHEN I confirm the model as a Fabrication Model
THEN Corsa starts ingestion for that model
AND processing status indicates geometry analysis and BOM extraction
```

### 4.3 Persist Imported Model into Corsa Data

```gherkin
GIVEN model ingestion is in progress
WHEN ingestion completes successfully
THEN model data and related metadata are stored in the Corsa database
AND the model is listed under Fabrication Models
```

### 4.4 Reflect Completed Import in Model Counts

```gherkin
GIVEN a project previously had N Fabrication Models
WHEN a new fabrication model import completes
THEN the Fabrication Models count increments to N+1
AND the updated count is visible in the project model panel
```

---

## 5. Handle New Version Alerts for Existing Fabrication Models

### Flow Diagram

```mermaid
flowchart LR
    ExistingFab["Existing fabrication model in Corsa"] -->|"Scan finds newer version"| VersionDetected["Version alert shown on existing model"]
    VersionDetected --> PendingDecision["User must decide update handling"]
    PendingDecision --> Deferred["Update action deferred (current implementation)"]
```

### 5.1 Detect New Version of an Existing Fabrication Model

```gherkin
GIVEN an existing Fabrication Model is already tracked in Corsa
WHEN Fetch New Models finds a newer version in Trimble Connect
THEN the model is identified as a version update instead of a brand-new model
AND the existing model entry is highlighted as pending update action
```

### 5.2 Keep Version Alert Visible Until Action Is Taken

```gherkin
GIVEN a fabrication model has a detected newer version
WHEN no version update action has been completed
THEN the warning indicator remains visible on that model entry
AND the project still reflects unresolved version attention needed
```

### 5.3 Acknowledge Update Workflow Is Deferred in This Scope

```gherkin
GIVEN a new version warning is shown for a fabrication model
WHEN I inspect available actions
THEN I can see that full update execution flow is not yet implemented in this feature slice
AND the version warning remains as a placeholder for future update management behavior
```

---

## 6. Confirm Synced State via Toast Feedback

> Users re-run Fetch New Models to confirm sync; empty results surface as a temporary toast. No separate reload controls or persistent in-panel sync indicators are required.

### Flow Diagram

```mermaid
flowchart LR
    UserFetch["User clicks Fetch New Models"] --> SyncCheck["Scan Trimble Connect"]
    SyncCheck -->|"No new models"| Toast["Temporary toast confirms sync and dismisses"]
    SyncCheck -->|"New model found"| Candidate["New Model section appears"]
```

### 6.1 Confirm No-New-Model State via Toast

```gherkin
GIVEN all detected new models have already been classified
WHEN I click Fetch New Models again and the scan finds no candidates
THEN a temporary toast reports that no new models were found
AND the toast dismisses automatically
AND no additional candidate decision is required
```

---

## 7. Use Multiple Entry Points to Reach the Same Model Ingestion Flow

### Flow Diagram

```mermaid
flowchart LR
    ProjectDetails["Project details page"] -->|"Open 3D Viewer"| Viewer["3D Viewer project data panel"]
    ProjectDetails -->|"Fetch before entering viewer"| ScanA["Scan path A"]
    Viewer -->|"Fetch inside viewer"| ScanB["Scan path B"]
    ScanA --> SameOutcome["Same candidate classification flow"]
    ScanB --> SameOutcome
```

### 7.1 Enter 3D Viewer Directly Without Pre-fetch

```gherkin
GIVEN I am on Project details
WHEN I open the 3D Viewer without running Fetch New Models first
THEN I can still open project data and view the same model counts and status indicators
```

### 7.2 Run Fetch from Inside 3D Viewer

```gherkin
GIVEN I entered the 3D Viewer directly
WHEN I trigger Fetch New Models from inside the viewer panel
THEN the scan result and candidate decision flow matches the behavior from Project details
AND classification still updates Fabrication Models and Other Models sections consistently
```

---

## Summary

| #         | Workflow                                                         | Scenarios        |
| --------- | ---------------------------------------------------------------- | ---------------- |
| 1         | Review Project Model Overview                                    | 3                |
| 2         | Fetch New Models from Trimble Connect                            | 4                |
| 3         | Classify New Models as Fabrication or Other                      | 5                |
| 4         | Import New Fabrication Model into Corsa                          | 4                |
| 5         | Handle New Version Alerts for Existing Fabrication Models        | 3                |
| 6         | Confirm Synced State via Toast Feedback                          | 1                |
| 7         | Use Multiple Entry Points to Reach the Same Model Ingestion Flow | 2                |
| **Total** |                                                                  | **22 scenarios** |

---

## Workflow Overview

```mermaid
flowchart TD
    Overview["Project Model Overview"] --> Fetch["Fetch New Models"]
    Fetch --> Decision["Classify Candidate Model"]
    Decision -->|Yes| Import["Ingest Fabrication Model"]
    Decision -->|No| Other["Store as Other Model"]
    Import --> Sync["Fetch again and confirm sync via toast"]
    Other --> Sync
    Fetch --> Version["Version Alert on Existing Fabrication Models"]
```

---

## Scenario Coverage

| State Category   | Covered | Missing                              | Notes                                                       |
| ---------------- | ------- | ------------------------------------ | ----------------------------------------------------------- |
| Happy path       | Yes     | -                                    | Includes detection, classification, import success          |
| Loading states   | Yes     | -                                    | Scan and ingestion processing states are described          |
| Empty states     | Partial | Detailed empty copy text             | No-new-model toast flow is covered                          |
| Error states     | No      | API/network and ingestion failures   | Not described in source; implement per standard patterns    |
| Validation       | Partial | Input validation rules               | Decision actions covered, but no field validation in source |
| Permissions/auth | No      | Role-based access behavior           | Not described in source; implement per standard patterns    |
| Offline/degraded | No      | TC unavailable/degraded cases        | Not described in source; implement per standard patterns    |
| Mobile behavior  | No      | Mobile-specific panel behavior       | Not described in source; implement per standard patterns    |
| Dark mode        | N/A     | -                                    | Handled by design system                                    |
| Accessibility    | Partial | Keyboard/ARIA details                | Not described in source; implement per standard patterns    |
| Edge cases       | Partial | Concurrent model changes, duplicates | Version-alert and re-scan loops partially covered           |

**Coverage Score:** 6/11 categories fully or partially covered

---

## Data Model Reference

### ModelCandidate Fields

| Field                 | Type                  | Description                                                           |
| --------------------- | --------------------- | --------------------------------------------------------------------- |
| `id`                  | string                | Unique model identifier from Trimble Connect                          |
| `name`                | string                | Display name shown in New Model section                               |
| `sourceProjectId`     | string                | Connected Trimble Connect project identifier                          |
| `isVersionOfExisting` | boolean               | Indicates candidate is a new version of an existing Fabrication Model |
| `detectedAt`          | string (ISO datetime) | Timestamp when scan detected this candidate                           |

### ModelClassification Values

- `fabrication` - Model is used for fabrication workflows and ingestion processing
- `other` - Model is kept for reference and not used for fabrication workflows
- `pending` - Model is detected but user decision is still required

### FabricationModelRecord Fields

| Field              | Type    | Description                                                 |
| ------------------ | ------- | ----------------------------------------------------------- |
| `id`               | string  | Internal model record identifier                            |
| `name`             | string  | Fabrication model display name                              |
| `currentVersionId` | string  | Current tracked version identifier                          |
| `hasNewerVersion`  | boolean | Indicates update attention is required                      |
| `ingestionStatus`  | string  | Status of import pipeline (`queued`, `processing`, `ready`) |

### ProjectModelSummary Fields

| Field                   | Type                  | Description                                     |
| ----------------------- | --------------------- | ----------------------------------------------- |
| `fabricationModelCount` | number                | Number shown in Fabrication Models section      |
| `otherModelCount`       | number                | Number shown in Other Models section            |
| `pendingCandidateCount` | number                | Number of models awaiting yes/no classification |
| `lastScanAt`            | string (ISO datetime) | Last time Fetch New Models executed             |

---

## Scope Boundaries

### In Scope

- New model detection from Trimble Connect
- User classification of new models into Fabrication Models vs Other Models
- Import pipeline for newly accepted Fabrication Models
- Version alert visibility for existing Fabrication Models
- Sync confirmation loop when no additional models are found

### Out of Scope (deferred)

- Full version update execution flow for existing Fabrication Models (replace/merge behavior)
- Failure recovery flows for ingestion/network errors
- Permissions/authorization-specific behavior

---

## Notes

- This extraction is generated from transcript/video source material (requirements) and describes intended behavior.
- Existing implementation references for cross-checking:
  - `libs/fabui-design/shared/data-access/src/lib/services/model-classification/`
  - `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/`
  - `libs/fabui-design/viewer-3d/feature/src/lib/components/model-panel/MODEL_LIFECYCLE.md`
  - `libs/fabui-design/projects/feature/src/lib/components/project-details/project-dashboard/`

---

## Next Step: Generate User Stories

Generate `MODEL_INGESTION_USER_STORIES.md` in `apps/fabui-design/docs/workflow-extractions/` by grouping these scenarios by implementation dependency and mapping to FAB Jira epics (starting with FAB-195).
